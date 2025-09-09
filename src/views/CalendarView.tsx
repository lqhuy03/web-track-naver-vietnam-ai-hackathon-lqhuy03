import { useMemo } from "react";
import dayjs from "dayjs";
import { useTodos } from "../state/TodoContext";

const Badge = ({ d }: { d: number | null }) =>
  d === null ? <span className="badge neutral">No due</span>
    : d < 0 ? <span className="badge danger">Overdue</span>
    : d <= 1 ? <span className="badge warn">Due soon</span>
    : <span className="badge ok">In {d}d</span>;

export default function CalendarView(){
  const { todos } = useTodos();
  const now = dayjs();

  const grouped = useMemo(()=>{
    const g = { today:[] as typeof todos, tomorrow:[], week:[], later:[], noDue:[] } as
      { today:typeof todos; tomorrow:typeof todos; week:typeof todos; later:typeof todos; noDue:typeof todos };
    todos.forEach(t=>{
      if(!t.dueAt){ g.noDue.push(t); return; }
      const d=dayjs(t.dueAt);
      if(d.isSame(now,"day")) g.today.push(t);
      else if(d.isSame(now.add(1,"day"),"day")) g.tomorrow.push(t);
      else if(d.isAfter(now) && d.diff(now,"day")<=7) g.week.push(t);
      else g.later.push(t);
    });
    return g;
  },[todos]);

  const daysLeft = (dueAt?:string|null)=> dueAt==null ? null : dayjs(dueAt).startOf("day").diff(now.startOf("day"),"day");

  const Section = ({title,items}:{title:string;items:typeof todos}) => items.length?(
    <section className="cal-section">
      <h3>{title}</h3>
      <ul className="cal-list">
        {items.map(t=>(
          <li key={t.id} className={`cal-item ${t.completed?"done":""}`}>
            <div className="cal-line">
              <span className="cal-title">{t.title}</span>
              <Badge d={daysLeft(t.dueAt)}/>
            </div>
            {t.dueAt && <div className="cal-meta">{dayjs(t.dueAt).format("DD/MM/YYYY HH:mm")}</div>}
          </li>
        ))}
      </ul>
    </section>
  ):null;

  return (
    <div className="calendar">
      <Section title="Today" items={grouped.today}/>
      <Section title="Tomorrow" items={grouped.tomorrow}/>
      <Section title="This Week" items={grouped.week}/>
      <Section title="Later" items={grouped.later}/>
      <Section title="No Due Date" items={grouped.noDue}/>
    </div>
  );
}
