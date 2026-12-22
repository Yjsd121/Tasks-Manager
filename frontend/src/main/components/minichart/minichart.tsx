import "./minichart.css";

import { type ListStast } from "../../../type";
interface Props {
  stats: ListStast;
}

export const Minichart: React.FC<Props> = ({ stats }) => {
  return (
    <section className="minichart-container">
      {stats.map((item) => (
        <div
          className="chart CardStyle"
          style={{
            borderTopColor: item.color,
          }}
          key={item.id}
        >
          <span className="chart-label">{item.title}</span>
          <p className="chart-value" style={{ color: item.color }}>
            {item.quantity}
          </p>
        </div>
      ))}
    </section>
  );
};
