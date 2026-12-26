// Accept the previous CI command as well as native Vitest options.
const args = process.argv.slice(2).flatMap(arg => {
    if (arg === '--watch=false') return [];
    if (arg === '--runInBand') return ['--no-file-parallelism', '--maxWorkers=1'];
    return [arg];
});
if (!args.includes('--watch') && !args.includes('-w')) args.unshift('run');
process.argv.splice(2, process.argv.length - 2, ...args);
await import(new URL('./vitest.mjs', import.meta.resolve('vitest/package.json')));
