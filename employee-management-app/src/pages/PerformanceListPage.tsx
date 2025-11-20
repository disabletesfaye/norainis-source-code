import { useEffect, useState } from "react";
import api from "../api";

interface Evaluation {
  id: number;
  user_id: number;
  employee_name: string;
  evaluator_name: string;
  evaluation_month: string;
  score: number;
  comments: string;
}

export default function PerformanceListPage() {
  const getCurrentMonth = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    return `${year}-${month}`;
  };

  const [month, setMonth] = useState(getCurrentMonth);
  const [evaluations, setEvaluations] = useState<Evaluation[]>([]);

  useEffect(() => {
    if (month) {
      api
        .get(`/performance/all?month=${month}`)
        .then((res) => setEvaluations(res.data))
        .catch((err) => console.error(err));
    }
  }, [month]);

  const formatMonth = (iso: string) => {
    const date = new Date(iso);
    return date.toLocaleDateString("en-GB", {
      month: "long",
      year: "numeric",
    });
  };

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold">📋 Staff Performance Overview</h1>

      <div>
        <label className="block font-medium mb-1">Select Month</label>
        <input
          type="month"
          className="input"
          value={month}
          onChange={(e) => setMonth(e.target.value)}
        />
      </div>

      {evaluations.length > 0 ? (
        <div className="mt-6">
          <table className="w-full table-auto text-sm bg-white rounded-xl overflow-hidden">
            <thead className="bg-gray-100 text-left">
              <tr>
                <th className="px-4 py-2">Employee</th>
                <th className="px-4 py-2">Evaluator</th>
                <th className="px-4 py-2">Month</th>
                <th className="px-4 py-2">Score</th>
                <th className="px-4 py-2">Comments</th>
              </tr>
            </thead>
            <tbody>
              {evaluations.map((e) => (
                <tr key={e.id} className="border-t">
                  <td className="px-4 py-2">{e.employee_name}</td>
                  <td className="px-4 py-2">{e.evaluator_name}</td>
                  <td className="px-4 py-2">
                    {formatMonth(e.evaluation_month)}
                  </td>
                  <td className="px-4 py-2">{e.score}</td>
                  <td className="px-4 py-2">{e.comments}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        month && (
          <p className="text-gray-500 text-sm mt-4">
            No evaluations found for {formatMonth(`${month}-01`)}
          </p>
        )
      )}
    </div>
  );
}
