const fs = require('fs');
const path = require('path');

// Speaker mapping for LibriSpeech samples
const speakerMap = {
  'librispeech_001': 'Speaker 2277',
  'librispeech_002': 'Speaker 2277',
  'librispeech_003': 'Speaker 2277',
  'librispeech_004': 'Speaker 2035',
  'librispeech_005': 'Speaker 2035',
  'librispeech_006': 'Speaker 2035',
  'librispeech_007': 'Speaker 2086',
  'librispeech_008': 'Speaker 2086',
  'librispeech_009': 'Speaker 2086',
  'librispeech_010': 'Speaker 7976',
  'librispeech_011': 'Speaker 7976',
  'librispeech_012': 'Speaker 7976',
  'librispeech_013': 'Speaker 1988',
  'librispeech_014': 'Speaker 1988',
  'librispeech_015': 'Speaker 1988',
  'librispeech_016': 'Speaker 777',
  'librispeech_017': 'Speaker 777',
  'librispeech_018': 'Speaker 777',
  'librispeech_019': 'Speaker 84',
  'librispeech_020': 'Speaker 84',
  'librispeech_021': 'Speaker 84',
  'librispeech_022': 'Speaker 1673',
  'librispeech_023': 'Speaker 1673',
  'librispeech_024': 'Speaker 1673',
  'librispeech_025': 'Speaker 8297',
  'librispeech_026': 'Speaker 8297',
  'librispeech_027': 'Speaker 8297',
  'librispeech_028': 'Speaker 5536',
  'librispeech_029': 'Speaker 5536',
  'librispeech_030': 'Speaker 5536',
};

const samplesPath = path.join(__dirname, '..', 'data', 'samples.json');
const samples = JSON.parse(fs.readFileSync(samplesPath, 'utf-8'));

// Add speaker field to each sample
const updatedSamples = samples.map(sample => {
  let speaker;
  
  if (sample.id.startsWith('sample_')) {
    // Google TTS samples
    speaker = 'Google';
  } else if (sample.id.startsWith('librispeech_')) {
    // LibriSpeech samples
    speaker = speakerMap[sample.id] || 'Unknown';
  } else {
    speaker = 'Unknown';
  }
  
  return {
    ...sample,
    speaker
  };
});

// Write back to file
fs.writeFileSync(samplesPath, JSON.stringify(updatedSamples, null, 2) + '\n');

console.log(`✓ Added speaker information to ${updatedSamples.length} samples`);
console.log('\nSpeaker distribution:');
const speakerCounts = {};
updatedSamples.forEach(s => {
  speakerCounts[s.speaker] = (speakerCounts[s.speaker] || 0) + 1;
});
Object.entries(speakerCounts).sort().forEach(([speaker, count]) => {
  console.log(`  ${speaker}: ${count} samples`);
});

