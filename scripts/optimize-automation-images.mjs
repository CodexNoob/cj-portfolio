import sharp from 'sharp';
import { stat } from 'node:fs/promises';

const files = [
  'VA AI Task Assistant project cover.png',
  'rag-knowledge-base-cover.png',
  'Web Chat.png',
  'Workflow.png',
  'RAG Workflow.png',
  'RAG Upload File.png'
];

for (const file of files) {
  const source = `assets/images/${file}`;
  const target = `assets/images/${file.replace(/\.png$/i, '.webp')}`;
  const { size: sourceBytes } = await stat(source);
  const result = await sharp(source)
    .resize({ width: 1600, withoutEnlargement: true })
    .webp({ quality: 84 })
    .toFile(target);
  console.log(`${file}: ${Math.round(sourceBytes / 1024)} KB -> ${Math.round(result.size / 1024)} KB`);
}
