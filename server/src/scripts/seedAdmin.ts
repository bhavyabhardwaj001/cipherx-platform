import readline from 'node:readline';
import { connectDatabase, disconnectDatabase } from '../database/index.js';
import { StaffUser } from '../models/staffUser.model.js';

interface CliArgs {
  username?: string;
  password?: string;
  email?: string;
}

function parseArgs(): CliArgs {
  const args = process.argv.slice(2);
  const result: CliArgs = {};

  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--username' && args[i + 1]) {
      result.username = args[++i];
    } else if (args[i] === '--password' && args[i + 1]) {
      result.password = args[++i];
    } else if (args[i] === '--email' && args[i + 1]) {
      result.email = args[++i];
    }
  }

  return result;
}

function promptText(query: string): Promise<string> {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  return new Promise((resolve) => {
    rl.question(query, (ans) => {
      rl.close();
      resolve(ans.trim());
    });
  });
}

function promptMasked(query: string): Promise<string> {
  return new Promise((resolve) => {
    const stdin = process.stdin;
    process.stdout.write(query);

    if (!stdin.isTTY) {
      // Fallback for non-interactive / piped environments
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
        // Backspace
        if (input.length > 0) {
          input = input.slice(0, -1);
          process.stdout.write('\b \b');
        }
      } else if (char === '\u0003') {
        // Ctrl+C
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

async function seedInitialAdmin(): Promise<void> {
  const cliArgs = parseArgs();

  console.log('=== CipherX Admin Provisioning ===');

  let username = (cliArgs.username || process.env.ADMIN_USERNAME || '').trim().toLowerCase();
  let email = (cliArgs.email || process.env.ADMIN_EMAIL || '').trim().toLowerCase() || null;
  let password = cliArgs.password || process.env.ADMIN_PASSWORD || '';

  if (!username) {
    username = (await promptText('Enter Admin Username (min 3 chars): ')).toLowerCase();
  }

  if (!username || username.length < 3) {
    console.error('Error: Admin username must be at least 3 characters.');
    process.exit(1);
  }

  if (!password) {
    password = await promptMasked('Enter Admin Password (min 8 chars): ');
    const confirm = await promptMasked('Confirm Admin Password: ');
    if (password !== confirm) {
      console.error('Error: Passwords do not match.');
      process.exit(1);
    }
  }

  if (!password || password.length < 8) {
    console.error('Error: Admin password must be at least 8 characters.');
    process.exit(1);
  }

  try {
    console.log('[Bootstrap] Connecting to database...');
    await connectDatabase();

    // Check if ANY admin already exists in the system (strictly one-time)
    const existingAdmin = await StaffUser.findOne({ role: 'admin' });
    if (existingAdmin) {
      console.warn('[Bootstrap] Aborting: An admin account already exists in the database.');
      console.warn('[Bootstrap] Initial admin creation is strictly one-time to prevent unauthorized takeovers.');
      await disconnectDatabase();
      process.exit(0);
    }

    const existingUsername = await StaffUser.findOne({ username });
    if (existingUsername) {
      console.error(`[Bootstrap] Aborting: User '${username}' already exists.`);
      await disconnectDatabase();
      process.exit(1);
    }

    const passwordHash = await StaffUser.hashPassword(password);

    await StaffUser.create({
      username,
      email,
      passwordHash,
      role: 'admin',
      status: 'active',
      createdBy: null,
    });

    console.log(`[Bootstrap] Initial admin account '${username}' created successfully.`);
    await disconnectDatabase();
    process.exit(0);
  } catch (error) {
    console.error('[Bootstrap] Failed to bootstrap initial admin:', error instanceof Error ? error.message : error);
    await disconnectDatabase();
    process.exit(1);
  }
}

void seedInitialAdmin();
