import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { LoggerModule } from 'nestjs-pino';
import { UpdaterModule } from './modules/updater/updater.module';
import { WifiModule } from './modules/wifi/wifi.module';
import { AuthenticationModule } from './modules/authentication/authentication.module';

// Binaire SEA : process.execPath = l'exécutable → .env à côté de lui (déposé manuellement,
// il n'est pas inclus dans la release). Dev (`nest start`) : process.execPath = node → .env
// relatif au cwd.
const execDirEnvPath = join(dirname(process.execPath), '.env');

@Module({
    imports: [
        ConfigModule.forRoot({
            envFilePath: existsSync(execDirEnvPath) ? execDirEnvPath : '.env'
        }),
        LoggerModule.forRoot({
            pinoHttp: {
                transport:
                    process.env.NODE_ENV !== 'production'
                        ? { target: 'pino-pretty', options: { singleLine: true } }
                        : undefined,
                level: process.env.LOG_LEVEL ?? 'info'
            }
        }),
        MongooseModule.forRootAsync({
            imports: [ConfigModule],
            inject: [ConfigService],
            useFactory: (config: ConfigService) => ({ uri: config.get<string>('MONGO_URI') })
        }),
        UpdaterModule,
        WifiModule,
        AuthenticationModule
    ]
})
export class AppModule {
}
