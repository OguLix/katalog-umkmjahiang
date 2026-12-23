import {
  Briefcase,
  Leaf,
  Scissors,
  UtensilsCrossed,
} from 'lucide-react';
import {
  KATEGORI_LIST,
  type KategoriId,
  type UmkmItem,
} from '../data/umkmData';

interface AboutAndCategoriesProps {
  allUmkm: UmkmItem[];
  activeCategory: KategoriId | 'semua';
  onSelectCategory: (kategori: KategoriId) => void;
}

const CATEGORY_ICON_MAP: Record<KategoriId, typeof UtensilsCrossed> = {
  kuliner: UtensilsCrossed,
  kerajinan: Scissors,
  'hasil-bumi': Leaf,
  jasa: Briefcase,
};

export function AboutAndCategories({
  allUmkm,
  activeCategory,
  onSelectCategory,
}: AboutAndCategoriesProps) {
  const countByCategory = (id: KategoriId) =>
    allUmkm.filter((item) => item.kategori === id).length;

  return (
    <section
      aria-labelledby="heading-kategori"
      className="py-8 sm:py-10 bg-white border-y border-[#E2DDD0]"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-5">
          <h2
            id="heading-kategori"
            className="font-display text-xl sm:text-2xl font-bold text-[#1B5E3C]"
          >
            Pilih Kategori Usaha
          </h2>
          <p className="text-sm text-[#4A554E]">
            Klik kategori untuk menyaring katalog di bawah.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {KATEGORI_LIST.map((kat) => {
            const Icon = CATEGORY_ICON_MAP[kat.id];
            const isSelected = activeCategory === kat.id;
            const count = countByCategory(kat.id);

            return (
              <button
                key={kat.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onSelectCategory(kat.id)}
                className={`group text-left p-4 rounded-xl border transition-colors flex items-start gap-3.5 min-h-[76px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B5E3C] ${
                  isSelected
                    ? 'bg-[#E3EFE8] border-[#1B5E3C] text-[#14482E]'
                    : 'bg-[#F7F5EE] border-[#E2DDD0] text-[#1F2922] hover:border-[#3B6649] hover:bg-[#EFECE2]'
                }`}
              >
                <span
                  className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                    isSelected
                      ? 'bg-[#1B5E3C] border-[#1B5E3C] text-white'
                      : 'bg-white border-[#E2DDD0] text-[#1B5E3C]'
                  }`}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <span
                      className={`text-sm font-bold leading-snug ${
                        isSelected ? 'text-[#14482E]' : 'text-[#1F2922]'
                      }`}
                    >
                      {kat.namaPendek}
                    </span>
                    <span
                      className={`text-xs font-semibold tabular-nums shrink-0 ${
                        isSelected ? 'text-[#14482E]' : 'text-[#A64B17]'
                      }`}
                    >
                      {count}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#4A554E] truncate">
                    {kat.contohProduk}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
