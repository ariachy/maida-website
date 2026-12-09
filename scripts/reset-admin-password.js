/**
 * Reset an admin password for the Maída admin panel.
 *
 * The admin login has no "forgot password" page, so this is the way back in.
 * It shows the admin accounts (so you can see your login email), asks for a
 * new password twice, saves it, and signs that account out everywhere.
 *
 * Run it on the server, from the site folder:
 *
 *     cd /home/thehlxvx/maida.pt
 *     node scripts/reset-admin-password.js
 *
 * Nothing is sent anywhere and the password is never shown or stored in plain text.
 */

const fs = require('fs');
const path = require('path');
const readline = require('readline');

const ROOT = path.resolve(__dirname, '..');

/** Read DATABASE_URL from .env when the shell does not already have it. */
function loadDatabaseUrlFromEnvFile() {
  if (process.env.DATABASE_URL) return;
  for (const file of ['.env', '.env.production', '.env.local', path.join('prisma', '.env')]) {
    const full = path.join(ROOT, file);
    if (!fs.existsSync(full)) continue;
    const match = fs.readFileSync(full, 'utf8').match(/^\s*DATABASE_URL\s*=\s*(.+)\s*$/m);
    if (match) {
      process.env.DATABASE_URL = match[1].trim().replace(/^["']|["']$/g, '');
      return;
    }
  }
}

/** Last resort: look for the SQLite file itself. */
function findDatabaseFile() {
  const found = [];
  for (const dir of ['prisma', 'data', '.', path.join('prisma', 'data')]) {
    const full = path.join(ROOT, dir);
    if (!fs.existsSync(full)) continue;
    for (const name of fs.readdirSync(full)) {
      if (/\.(db|sqlite|sqlite3)$/i.test(name)) found.push(path.join(full, name));
    }
  }
  return [...new Set(found)];
}

function ask(question) {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  return new Promise((resolve) =>
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer.trim());
    })
  );
}

/** Ask for a password without showing it on screen. */
function askHidden(question) {
  if (!process.stdin.isTTY) return ask(question);
  return new Promise((resolve) => {
    const stdin = process.stdin;
    process.stdout.write(question);
    stdin.setRawMode(true);
    stdin.resume();
    stdin.setEncoding('utf8');
    let value = '';
    const onData = (chunk) => {
      for (const char of chunk) {
        if (char === '\r' || char === '\n' || char === '\u0004') {
          stdin.setRawMode(false);
          stdin.pause();
          stdin.removeListener('data', onData);
          process.stdout.write('\n');
          resolve(value);
          return;
        }
        if (char === '\u0003') {
          stdin.setRawMode(false);
          process.stdout.write('\nCancelled. Nothing was changed.\n');
          process.exit(1);
        }
        if (char === '\u007f' || char === '\b') {
          if (value.length > 0) {
            value = value.slice(0, -1);
            process.stdout.write('\b \b');
          }
          continue;
        }
        value += char;
        process.stdout.write('*');
      }
    };
    stdin.on('data', onData);
  });
}

/** Same rules as the admin panel's "add user" form. */
function passwordProblems(password) {
  const problems = [];
  if (password.length < 8) problems.push('at least 8 characters');
  if (!/[A-Z]/.test(password)) problems.push('one capital letter');
  if (!/[a-z]/.test(password)) problems.push('one small letter');
  if (!/[0-9]/.test(password)) problems.push('one number');
  return problems;
}

async function main() {
  console.log('\nMaída admin - reset password\n');

  loadDatabaseUrlFromEnvFile();

  let PrismaClient;
  let bcrypt;
  try {
    ({ PrismaClient } = require('@prisma/client'));
    bcrypt = require('bcryptjs');
  } catch (err) {
    console.log('Could not load the site\'s packages. Run this from the site folder,');
    console.log('after entering the Node environment shown in cPanel > Setup Node.js App.');
    console.log('Detail: ' + err.message);
    process.exit(1);
  }

  let options;
  if (!process.env.DATABASE_URL) {
    const files = findDatabaseFile();
    if (files.length !== 1) {
      console.log('Could not tell where the database is (DATABASE_URL is not set).');
      if (files.length > 1) console.log('Database files found:\n  ' + files.join('\n  '));
      console.log('Nothing was changed. Send this message to Claude.');
      process.exit(1);
    }
    console.log('Using database file: ' + files[0]);
    options = { datasources: { db: { url: 'file:' + files[0] } } };
  }

  const prisma = new PrismaClient(options);

  try {
    const users = await prisma.user.findMany({ orderBy: { createdAt: 'asc' } });

    if (users.length === 0) {
      console.log('There are no admin accounts in this database.');
      console.log('Nothing was changed. Send this message to Claude.');
      return;
    }

    console.log('Admin accounts (the email is your username):\n');
    users.forEach((user, i) => {
      const last = user.lastLogin ? user.lastLogin.toISOString().slice(0, 10) : 'never';
      console.log(
        `  ${i + 1}. ${user.email}` +
          (user.name ? `  (${user.name})` : '') +
          (user.isPrimary ? '  [main admin]' : '') +
          `  last login: ${last}`
      );
    });
    console.log('');

    let user = users[0];
    if (users.length > 1) {
      const answer = await ask(`Which account? Type a number 1-${users.length}: `);
      const index = parseInt(answer, 10);
      if (!index || index < 1 || index > users.length) {
        console.log('Not a valid number. Nothing was changed.');
        return;
      }
      user = users[index - 1];
    }

    console.log(`New password for ${user.email}`);
    console.log('(at least 8 characters, with a capital letter, a small letter and a number)\n');

    const first = await askHidden('New password: ');
    const problems = passwordProblems(first);
    if (problems.length > 0) {
      console.log('That password needs: ' + problems.join(', ') + '. Nothing was changed.');
      return;
    }
    const second = await askHidden('Type it again: ');
    if (first !== second) {
      console.log('The two passwords are not the same. Nothing was changed.');
      return;
    }

    const passwordHash = await bcrypt.hash(first, 12);
    await prisma.user.update({ where: { id: user.id }, data: { passwordHash } });
    await prisma.session.deleteMany({ where: { userId: user.id } });

    console.log('\nDone. The password is changed.');
    console.log('Log in at https://maida.pt/admin');
    console.log('Email:    ' + user.email);
    console.log('Password: the one you just typed\n');
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.log('\nSomething went wrong. Nothing more was changed.');
  console.log('Send this message to Claude: ' + (err && err.message ? err.message : err));
  process.exit(1);
});
