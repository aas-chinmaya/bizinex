export default function PrimaryAdminBadge() {
  return (
    <span
      aria-label="Primary Account"
      title="Primary Account"
      className="
        inline-flex
        shrink-0
        items-center
        justify-center
        whitespace-nowrap
        rounded-full
        border border-rose-500
        bg-rose-50
        px-3 py-1.5
        text-[12px]
        font-semibold
        leading-none
        tracking-wide
        text-rose-900
        align-middle
      "
    >
      <span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-rose-700" />
      Primary Account
    </span>
  );
}
