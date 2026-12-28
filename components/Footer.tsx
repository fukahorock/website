const START_YEAR = 2012;

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-slate-200 bg-white px-6 py-8 text-center text-xs text-slate-500">
      <p>
        &copy; {START_YEAR}-{year} Yu-ki Fukahori
      </p>
      <p className="mx-auto mt-3 max-w-xl leading-relaxed">
        当サイトで紹介している作品の画像・書影などの著作権は、作者および各出版社・配信元などの権利者に帰属します。無断での転載・複製はご遠慮ください。
      </p>
      <p className="mx-auto mt-1.5 max-w-xl leading-relaxed">
        Amazonのアソシエイトとして、適格販売により収入を得ています。
      </p>
    </footer>
  );
}
