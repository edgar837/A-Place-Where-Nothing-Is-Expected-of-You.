// node one-file.cjs garden.html : the whole garden as a single page, with its sounds inside it. This is the version to put on claude.ai.
const fs = require('fs'), path = require('path'), at = name => path.join(__dirname, name);
const sounds = ['piano.mp3', 'goodnight.mp3'].filter(name => fs.existsSync(at(name)))
  .map(name => `<audio id="${name}" preload="none" src="data:audio/mpeg;base64,${fs.readFileSync(at(name), 'base64')}"></audio>\n`);
fs.writeFileSync(process.argv[2], fs.readFileSync(at('index.html'), 'utf8').replace('</body>', () => sounds.join('') + '</body>'));
