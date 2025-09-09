import { useTodos } from "../state/TodoContext";

function Bar({ value, max=100, label }:{ value:number; max?:number; label:string }){
  const pct = Math.max(0, Math.min(100, Math.round((value/max)*100)));
  return (
    <div className="bar">
      <div className="bar-fill" style={{width:`${pct}%`}} />
      <span className="bar-label">{label}: {value}</span>
    </div>
  );
}

export default function StatsView(){
  const { stats:{ total, done, rate, est, actual } } = useTodos();
  return (
    <div className="stats">
      <div className="stats-grid">
        <div className="panel">
          <h3>Overview</h3>
          <p>Total tasks: <b>{total}</b></p>
          <p>Completed: <b>{done}</b></p>
          <p>Completion rate: <b>{rate}%</b></p>
        </div>
        <div className="panel">
          <h3>Time</h3>
          <Bar value={rate} label="Completion %" />
          <Bar value={actual} max={Math.max(est,1)} label="Actual mins vs Est" />
          <p>Estimated (mins): <b>{est}</b></p>
          <p>Actual (mins): <b>{actual}</b></p>
        </div>
      </div>
      <p className="note">*Actual mins = completedAt − createdAt.</p>
    </div>
  );
}
