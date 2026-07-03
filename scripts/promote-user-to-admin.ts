import { NestFactory } from '@nestjs/core';
import { AppModule } from '../src/app.module';
import { UserDefaultRole } from '../src/modules/user/enums/user-default-role.enum';
import { UserRepository } from '../src/modules/user/repositories/user.repository';

function getEmailArg(): string | null {
  const emailFlagIndex = process.argv.indexOf('--email');
  if (emailFlagIndex !== -1 && process.argv[emailFlagIndex + 1]) {
    return process.argv[emailFlagIndex + 1].trim().toLowerCase();
  }

  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  return email || null;
}

async function main(): Promise<void> {
  const email = getEmailArg();
  if (!email) {
    console.error('Informe o e-mail: --email admin@clube.com');
    process.exit(1);
  }

  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ['error', 'warn', 'log'],
  });

  try {
    const userRepository = app.get(UserRepository);
    const user = await userRepository.findByEmail(email);

    if (!user) {
      console.error(`Usuário não encontrado: ${email}`);
      process.exit(1);
    }

    const updated = await userRepository.setDefaultRole(
      user.id,
      UserDefaultRole.PLATFORM_ADMIN,
    );

    if (!updated) {
      console.error('Não foi possível promover o usuário.');
      process.exit(1);
    }

    console.log(`Usuário promovido a PLATFORM_ADMIN: ${updated.email}`);
  } catch (error: unknown) {
    if (
      typeof error === 'object' &&
      error !== null &&
      'driverError' in error &&
      typeof error.driverError === 'object' &&
      error.driverError !== null &&
      'constraint' in error.driverError &&
      error.driverError.constraint === 'CHK_users_default_role'
    ) {
      console.error(
        'A migration PLATFORM_ADMIN ainda não foi aplicada. Rode antes:\n  npm run migration:run',
      );
      process.exit(1);
    }

    throw error;
  } finally {
    await app.close();
  }
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
