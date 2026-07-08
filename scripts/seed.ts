import 'reflect-metadata';
import { AppDataSource } from '../backend/src/database/data-source';
import { Competition, CompetitionType } from '../backend/src/modules/competitions/entities/competition.entity';

const COMPETITIONS = [
  { apiId: 39,  name: 'Premier League',   country: 'England',       flag: '🏴󠁧󠁢󠁥󠁮󠁧󠁿', type: CompetitionType.LEAGUE,        season: '2024', sortOrder: 1  },
  { apiId: 140, name: 'La Liga',           country: 'Spain',         flag: '🇪🇸', type: CompetitionType.LEAGUE,        season: '2024', sortOrder: 2  },
  { apiId: 78,  name: 'Bundesliga',        country: 'Germany',       flag: '🇩🇪', type: CompetitionType.LEAGUE,        season: '2024', sortOrder: 3  },
  { apiId: 135, name: 'Serie A',           country: 'Italy',         flag: '🇮🇹', type: CompetitionType.LEAGUE,        season: '2024', sortOrder: 4  },
  { apiId: 61,  name: 'Ligue 1',           country: 'France',        flag: '🇫🇷', type: CompetitionType.LEAGUE,        season: '2024', sortOrder: 5  },
  { apiId: 2,   name: 'Champions League',  country: 'Europe',        flag: '🏆', type: CompetitionType.CUP,           season: '2024', sortOrder: 6  },
  { apiId: 3,   name: 'Europa League',     country: 'Europe',        flag: '🌍', type: CompetitionType.CUP,           season: '2024', sortOrder: 7  },
  { apiId: 848, name: 'Conference League', country: 'Europe',        flag: '⭐', type: CompetitionType.CUP,           season: '2024', sortOrder: 8  },
  { apiId: 1,   name: 'FIFA World Cup',    country: 'International', flag: '🌐', type: CompetitionType.INTERNATIONAL, season: '2026', sortOrder: 9  },
  { apiId: 4,   name: 'UEFA Euro',         country: 'Europe',        flag: '🇪🇺', type: CompetitionType.INTERNATIONAL, season: '2024', sortOrder: 10 },
  { apiId: 13,  name: 'AFCON',             country: 'Africa',        flag: '🌍', type: CompetitionType.INTERNATIONAL, season: '2025', sortOrder: 11 },
  { apiId: 9,   name: 'Copa America',      country: 'South America', flag: '🌎', type: CompetitionType.INTERNATIONAL, season: '2024', sortOrder: 12 },
  { apiId: 253, name: 'MLS',               country: 'USA',           flag: '🇺🇸', type: CompetitionType.LEAGUE,        season: '2024', sortOrder: 13 },
  { apiId: 307, name: 'Saudi Pro League',  country: 'Saudi Arabia',  flag: '🇸🇦', type: CompetitionType.LEAGUE,        season: '2024', sortOrder: 14 },
];

async function seed() {
  await AppDataSource.initialize();
  const repo = AppDataSource.getRepository(Competition);

  console.log('🌱 Seeding competitions...');
  for (const comp of COMPETITIONS) {
    const existing = await repo.findOne({ where: { apiId: comp.apiId } });
    if (!existing) {
      await repo.save(repo.create(comp));
      console.log(`  ✅ ${comp.name}`);
    } else {
      console.log(`  ⏭️  ${comp.name} (exists)`);
    }
  }

  console.log('\n✅ Seed complete');
  await AppDataSource.destroy();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});