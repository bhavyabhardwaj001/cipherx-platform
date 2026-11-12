import readline from 'node:readline';
import { connectDatabase, disconnectDatabase } from '../database/index.js';
import { StaffUser } from '../models/staffUser.model.js';

interface CliArgs {
  username?: string;
  password?: string;
}

function parseArgs(): CliArgs {
  const args = process.argv.slice(2);
  const result: CliArgs = {};

  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--username' && args[i + 1]) {
      result.username = args[++i];
    } else if (args[i] === '--password' && args[i + 1]) {
      result.password = args[++i];
    }
  }

  return result;
}

function promptMasked(query: string): Promise<string> {
  return new Promise((resolve) => {
    const stdin = process.stdin;
    process.stdout.write(query);

    if (!stdin.isTTY) {
      const rl = readline.createInterface({ input: stdin, output: process.stdout });
      rl.question('', (ans) => {
        rl.close();
        resolve(ans.trim());
      });
      return;
    }

    let input = '';
    stdin.setRawMode(true);
    stdin.resume();

    const onData = (buffer: Buffer) => {
      const char = buffer.toString('utf-8');

      if (char === '\r' || char === '\n' || char === '\u0004') {
        stdin.setRawMode(false);
        stdin.pause();
        stdin.removeListener('data', onData);
        process.stdout.write('\n');
        resolve(input.trim());
      } else if (char === '\u0008' || char === '\x7f') {
        if (input.length > 0) {
          input = input.slice(0, -1);
          process.stdout.write('\b \b');
        }
      } else if (char === '\u0003') {
        stdin.setRawMode(false);
        process.stdout.write('\n');
        process.exit(1);
      } else {
        input += char;
        process.stdout.write('*');
      }
    };

    stdin.on('data', onData);
  });
}

async function resetAdminPassword(): Promise<void> {
  const cliArgs = parseArgs();

  console.log('=== CipherX Admin Password Reset ===');

  const username = (cliArgs.username || 'admin').trim().toLowerCase();
  let password = cliArgs.password || '';

  if (!password) {
    password = await promptMasked(`Enter new password for '${username}' (min 8 chars): `);
    const confirm = await promptMasked('Confirm new password: ');

    if (password !== confirm) {
      console.error('\nError: Passwords do not match.');
      process.exit(1);
    }
  }

  if (password.length < 8) {
    console.error('Error: Password must be at least 8 characters.');
    process.exit(1);
  }

  try {
    await connectDatabase();

    const admin = await StaffUser.findOne({
      $or: [{ username }, { role: 'admin' }],
    });

    if (!admin) {
      console.error(`\nError: No administrator account found matching '${username}'.`);
      await disconnectDatabase();
      process.exit(1);
    }

    admin.passwordHash = await StaffUser.hashPassword(password);
    admin.status = 'active';
    await admin.save();

    console.log(`\n[Reset] Successfully updated password for administrator '${admin.username}'.`);
    await disconnectDatabase();
    process.exit(0);
  } catch (error) {
    console.error('[Reset] Failed to update admin password:', error);
    await disconnectDatabase();
    process.exit(1);
  }
}

void resetAdminPassword();
