import Phaser from 'phaser';
import type { CharacterAppearance } from '@/shared/character.js';
import { avatarCanvas, type Facing } from './avatar.js';

const WORLD_WIDTH = 1600;
const WORLD_HEIGHT = 1000;

export function createSimulatorGame(
  parent: HTMLElement,
  appearance: CharacterAppearance,
  farmName: string,
): Phaser.Game {
  class FarmYardScene extends Phaser.Scene {
    private player!: Phaser.Physics.Arcade.Sprite;
    private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
    private wasd!: Record<'up' | 'down' | 'left' | 'right', Phaser.Input.Keyboard.Key>;
    private facing: Facing = 'down';
    private walkFrame = 0;
    private lastFrameAt = 0;

    constructor() {
      super('farm-yard');
    }

    preload() {
      this.load.image('farm-grass', '/assets/game/farm-grass.png');
    }

    create() {
      this.physics.world.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
      this.add
        .tileSprite(WORLD_WIDTH / 2, WORLD_HEIGHT / 2, WORLD_WIDTH, WORLD_HEIGHT, 'farm-grass')
        .setDepth(-2);
      const decor = this.add.graphics();
      decor.fillStyle(0xe8d3a2).fillRoundedRect(1060, 120, 370, 230, 16);
      decor.fillStyle(0x8e382d).fillTriangle(1030, 145, 1245, 28, 1460, 145);
      decor.fillStyle(0x345c46).fillRect(1186, 225, 110, 125);
      decor.lineStyle(9, 0x6b4e2f);
      decor.strokeRect(38, 38, WORLD_WIDTH - 76, WORLD_HEIGHT - 76);
      this.add
        .text(1090, 170, `${farmName}\nPOULTRY YARD`, {
          fontFamily: 'system-ui, sans-serif',
          fontSize: '22px',
          color: '#2d4b3a',
          align: 'center',
          fontStyle: 'bold',
        })
        .setDepth(1);

      for (const facing of ['down', 'left', 'right', 'up'] as const) {
        for (const step of [0, 1])
          this.textures.addCanvas(
            `avatar-${facing}-${step}`,
            avatarCanvas(appearance, facing, step),
          );
      }
      this.player = this.physics.add
        .sprite(400, 520, 'avatar-down-0')
        .setScale(2)
        .setCollideWorldBounds(true);
      this.player.body?.setSize(18, 18).setOffset(7, 28);
      this.cameras.main.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
      this.cameras.main.startFollow(this.player, true, 0.08, 0.08);
      this.cursors = this.input.keyboard!.createCursorKeys();
      this.wasd = this.input.keyboard!.addKeys({
        up: 'W',
        down: 'S',
        left: 'A',
        right: 'D',
      }) as typeof this.wasd;
      this.input.keyboard!.on('keydown-ESC', () => this.scene.pause());
      this.events.once(Phaser.Scenes.Events.SHUTDOWN, () =>
        this.input.keyboard?.removeAllListeners(),
      );
    }

    update(time: number) {
      const left = this.cursors.left.isDown || this.wasd.left.isDown;
      const right = this.cursors.right.isDown || this.wasd.right.isDown;
      const up = this.cursors.up.isDown || this.wasd.up.isDown;
      const down = this.cursors.down.isDown || this.wasd.down.isDown;
      const direction = new Phaser.Math.Vector2(
        Number(right) - Number(left),
        Number(down) - Number(up),
      );
      if (direction.lengthSq() > 0) {
        direction.normalize().scale(190);
        this.player.setVelocity(direction.x, direction.y);
        if (Math.abs(direction.x) > Math.abs(direction.y))
          this.facing = direction.x < 0 ? 'left' : 'right';
        else this.facing = direction.y < 0 ? 'up' : 'down';
        if (time - this.lastFrameAt > 180) {
          this.walkFrame = 1 - this.walkFrame;
          this.lastFrameAt = time;
        }
      } else {
        this.player.setVelocity(0, 0);
        this.walkFrame = 0;
      }
      this.player.setTexture(`avatar-${this.facing}-${this.walkFrame}`);
    }
  }

  return new Phaser.Game({
    type: Phaser.AUTO,
    parent,
    width: 960,
    height: 540,
    backgroundColor: '#6f9e39',
    pixelArt: true,
    physics: { default: 'arcade', arcade: { debug: false } },
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    scene: [FarmYardScene],
  });
}
