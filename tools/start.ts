import {spawn} from 'child_process';

/*
 * Run a development server to serve static content
 */
console.log('Running development web server ...');
const server = spawn(
    'tsx',
    ['tools/developmentWebServer.ts'],
    {
        stdio: 'inherit',
        shell: process.platform === 'win32',
    },
);

/*
 * Run the rolldown bundler in watch mode
 */
console.log('Starting rolldown build ...');
const rolldown = spawn(
    'rolldown',
    ['--config', 'build/rolldown.config.ts', '--watch'],
    {
        stdio: 'inherit',
        shell: process.platform === 'win32',
    },
);

/*
 * Handle shutdown
 */
function shutdown() {
    rolldown.kill();
    server.kill();
    process.exit();
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
