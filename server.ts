import { NestFactory } from '@nestjs/core';
import { Module, Controller, Get, Post, Body, Param, Injectable } from '@nestjs/common';
import { TypeOrmModule, InjectRepository } from '@nestjs/typeorm';
import { Entity, PrimaryGeneratedColumn, Column, Repository, CreateDateColumn } from 'typeorm';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import express from 'express';

// --- Entities ---

@Entity()
class Phone {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column()
  brand: string;

  @Column('decimal', { precision: 10, scale: 2 })
  price: number;

  @Column('decimal', { precision: 10, scale: 2 })
  originalPrice: number;

  @Column()
  condition: string;

  @Column()
  storage: string;

  @Column()
  color: string;

  @Column()
  image: string;

  @Column('simple-array')
  tags: string[];

  @Column({ default: 0 })
  stock: number;
}

@Entity()
class Order {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  phoneId: number;

  @Column()
  userId: string;

  @Column({ default: 'PENDING' })
  status: string;

  @CreateDateColumn()
  createdAt: Date;
}

// --- Services ---

@Injectable()
class PhoneService {
  constructor(
    @InjectRepository(Phone)
    private phoneRepository: Repository<Phone>,
  ) {}

  findAll() {
    return this.phoneRepository.find();
  }

  findOne(id: number) {
    return this.phoneRepository.findOneBy({ id });
  }

  async snatch(phoneId: number, userId: string) {
    const phone = await this.phoneRepository.findOneBy({ id: phoneId });
    if (!phone || phone.stock <= 0) {
      return { success: false, message: '手慢了，已抢光！' };
    }

    // 模拟原子性扣减库存 (实际生产应使用数据库事务或 Redis)
    phone.stock -= 1;
    await this.phoneRepository.save(phone);
    
    return { success: true, message: '抢单成功！' };
  }
}

// --- Controllers ---

@Controller('api/phones')
class PhoneController {
  constructor(private readonly phoneService: PhoneService) {}

  @Get()
  findAll() {
    return this.phoneService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.phoneService.findOne(+id);
  }

  @Post('snatch')
  snatch(@Body() body: { phoneId: number; userId: string }) {
    return this.phoneService.snatch(body.phoneId, body.userId);
  }
}

// --- App Module ---

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'sqlite', // 演示环境使用 sqlite，实际生产可改为 mysql
      database: 'zhuanzhuan.sqlite',
      entities: [Phone, Order],
      synchronize: true,
    }),
    TypeOrmModule.forFeature([Phone, Order]),
  ],
  controllers: [PhoneController],
  providers: [PhoneService],
})
class AppModule {}

// --- Main ---

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const expressApp = app.getHttpAdapter().getInstance();

  // 初始化 Mock 数据
  const phoneRepo = app.get<Repository<Phone>>('PhoneRepository');
  const count = await phoneRepo.count();
  if (count === 0) {
    await phoneRepo.save([
      {
        name: 'iPhone 15 Pro Max',
        brand: 'Apple',
        price: 6599,
        originalPrice: 9999,
        condition: '99新',
        storage: '256GB',
        color: '原色钛金属',
        image: 'https://picsum.photos/seed/iphone15/400/400',
        tags: ['自营', '顺丰包邮', '7天无理由'],
        stock: 5,
      },
      {
        name: 'Huawei Mate 60 Pro',
        brand: 'Huawei',
        price: 5299,
        originalPrice: 6999,
        condition: '准新',
        storage: '512GB',
        color: '雅川青',
        image: 'https://picsum.photos/seed/mate60/400/400',
        tags: ['官方验', '极速发货'],
        stock: 3,
      },
    ]);
  }

  // Vite Integration
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    expressApp.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    expressApp.use(express.static(distPath));
    expressApp.get('*', (req: any, res: any) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  await app.listen(3000, '0.0.0.0');
}

bootstrap();
