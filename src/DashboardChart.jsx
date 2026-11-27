
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

function DashboardChart({ orders }) {
  // Create the last 12 months, including the current month
  const monthlyData = Array.from({ length: 12 }, (_, index) => {
    const date = new Date();
    date.setDate(1);
    date.setMonth(date.getMonth() - (11 - index));

    return {
      month: date.toLocaleDateString("en-US", {
        month: "short",
        year: "numeric",
      }),
      monthKey: `${date.getFullYear()}-${date.getMonth()}`,
      revenue: 0,
    };
  });

  // Add each order's amount to the correct month
  orders.forEach((order) => {
    const orderDate = new Date(order.date);

    if (Number.isNaN(orderDate.getTime())) return;

    const orderMonthKey =
      `${orderDate.getFullYear()}-${orderDate.getMonth()}`;

    const month = monthlyData.find(
      (item) => item.monthKey === orderMonthKey
    );

    if (month) {
      const amount = Number(
        String(order.amount).replace(/[^\d.-]/g, "")
      );

      if (Number.isFinite(amount)) {
        month.revenue += amount;
      }
    }
  });

  return (
    <section className="chart-panel">
      <h2>Monthly Revenue</h2>

      <div className="chart-area">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={monthlyData}
            margin={{ top: 12, right: 8, left: -18, bottom: 4 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="var(--border)"
            />

            <XAxis
              dataKey="month"
              stroke="var(--muted)"
              tick={{ fontSize: 12 }}
            />

            <YAxis
              stroke="var(--muted)"
              tick={{ fontSize: 12 }}
              width={50}
            />

            <Tooltip
              formatter={(value) => [
                `${Number(value).toLocaleString("en-US")} DA`,
                "Revenue",
              ]}
              contentStyle={{
                backgroundColor: "#211e22",
                border: "1px solid #684568",
                borderRadius: "10px",
                color: "#f5f1f5",
              }}
            />

            <Line
              type="monotone"
              dataKey="revenue"
              stroke="var(--accent)"
              strokeWidth={3}
              dot={{ fill: "var(--accent)", r: 4 }}
              activeDot={{ r: 7 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}

export default DashboardChart;
