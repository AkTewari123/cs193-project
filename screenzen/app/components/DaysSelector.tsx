export default function DaysSelector({ day }: { day: string }) {
  return (
    <div className="grid grid-cols-2 gap-4">
      {day.charAt(0).toUpperCase() + day.slice(1)}:{" "}
      <input
        type="number"
        defaultValue="30"
        id={day}
        className="border border-gray p-1 rounded-sm"
      />
    </div>
  );
}
