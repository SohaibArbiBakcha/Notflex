export default function Toast({ msg, show }) {
  return (
    <div
      className={`fixed bottom-8 left-1/2 -translate-x-1/2 bg-primary text-white px-6 py-3 rounded-lg text-sm font-medium z-[500] shadow-[0_4px_20px_rgba(26,111,255,0.4)] whitespace-nowrap transition-transform duration-300 ${
        show ? 'translate-y-0' : 'translate-y-[120px]'
      }`}
    >
      {msg}
    </div>
  );
}
