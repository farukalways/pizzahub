const pepperoni = [
  [150, 120], [250, 105], [290, 200], [235, 285], [135, 265], [110, 185], [200, 190],
];

export default function PizzaArt() {
  return (
    <svg viewBox="0 0 400 400" role="img" aria-label="Pizza illustration" className="w-full">
      <circle cx="200" cy="200" r="180" className="fill-[#F77F00] dark:fill-[#FF9F1C]" />
      <circle cx="200" cy="200" r="152" className="fill-[#FEF3C7]" />
      {pepperoni.map(([cx, cy]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="24" className="fill-[#E63946]" />
      ))}
      {[[195, 100], [165, 190], [255, 160], [190, 250], [290, 255], [95, 235]].map(([cx, cy]) => (
        <ellipse key={`${cx}-${cy}`} cx={cx} cy={cy} rx="13" ry="7" className="fill-[#16A34A]" />
      ))}
      {[0, 60, 120].map((angle) => (
        <line
          key={angle}
          x1="48" y1="200" x2="352" y2="200"
          strokeWidth="3"
          transform={`rotate(${angle} 200 200)`}
          className="stroke-[#F77F00]"
        />
      ))}
    </svg>
  );
}
