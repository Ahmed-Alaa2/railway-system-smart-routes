/**
 * Runs the backend, the AI delay service and the frontend together: `npm run dev`.
 * The AI service is optional: without it the planner uses historical average delays.
 */
import { spawn, spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const isWindows = process.platform === 'win32';
const aiDir = path.join(root, 'ai-service');
const python = path.join(aiDir, '.venv', isWindows ? 'Scripts/python.exe' : 'bin/python');

const children = [];
let stopping = false;

function stopAll(code) {
    if (stopping) return;
    stopping = true;
    for (const child of children) {
        if (child.exitCode !== null) continue;
        // Kill the whole process tree, not only the shell that started it
        if (isWindows) spawnSync('taskkill', ['/pid', String(child.pid), '/T', '/F'], { stdio: 'ignore' });
        else process.kill(-child.pid, 'SIGTERM');
    }
    process.exitCode = code;
}

function run(name, command, cwd, { required = true } = {}) {
    const child = spawn(command, { cwd, shell: true, detached: !isWindows });
    children.push(child);

    for (const stream of [child.stdout, child.stderr]) {
        let rest = '';
        stream.setEncoding('utf8');
        stream.on('data', (chunk) => {
            const lines = (rest + chunk).split(/\r?\n/);
            rest = lines.pop();
            for (const line of lines) console.log(`[${name}] ${line}`);
        });
    }

    child.on('exit', (code) => {
        if (stopping) return;
        console.log(`[${name}] stopped (exit code ${code})`);
        if (required) stopAll(code ?? 1);
        else console.log(`[${name}] the app keeps running with historical average delays`);
    });
}

process.on('SIGINT', () => stopAll(0));
process.on('SIGTERM', () => stopAll(0));

run('backend', 'npm run dev', path.join(root, 'backend'));
if (existsSync(python)) {
    run('ai', `"${python}" -m uvicorn app:app --port 8000`, aiDir, { required: false });
} else {
    console.log('[ai] ai-service/.venv not found, so the AI service is skipped (see README.md)');
}
run('frontend', 'npm run dev', path.join(root, 'frontend'));
