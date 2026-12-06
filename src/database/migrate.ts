import { NestFactory } from '@nestjs/core';
import { DataSource } from 'typeorm';
import { AppModule } from '../app.module';

async function migrate() {
  process.env.TYPEORM_SYNCHRONIZE = 'false';
  const app = await NestFactory.createApplicationContext(AppModule);

  try {
    const dataSource = app.get(DataSource);
    await dataSource.runMigrations();
    console.info('Database migrations completed.');
  } finally {
    await app.close();
  }
}

migrate().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
