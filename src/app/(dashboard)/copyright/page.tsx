export default function CopyrightPage() {
  const year = new Date().getFullYear();

  return (
    <section className="rounded-2xl border border-border bg-white p-6 shadow-sm">
      <h1 className="text-xl font-semibold text-gray-900">Copyright</h1>
      <p className="mt-3 text-sm text-gray-600">
        © {year} Biznex. All rights reserved.
      </p>
    </section>
  );
}
