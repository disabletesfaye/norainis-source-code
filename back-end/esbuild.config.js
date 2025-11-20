const { build } = require('esbuild');

build({
  entryPoints: ['index.js'], // adjust if your main file is elsewhere
  bundle: true,
  platform: 'node',
  target: ['node18'],
  outfile: 'dist/app.js',
  external: [ // Exclude native modules or things installed separately
    'canvas',
    'sqlite3',
    'bcrypt',
    'sharp'
  ],
  sourcemap: true,
  minify: false, // enable if you want small size
  loader: {
    '.sql': 'text', // include if you want to inline SQL files
  },
}).catch(() => process.exit(1));
