import type { Todo } from "../state/TodoContext";
import TodoItem from "./TodoItem";

type Props = {
  todos: Todo[];
  onToggle: (id:number)=>void;
  onDelete: (id:number)=>void;
  onEdit: (id:number,newTitle:string)=>void;
};

export default function TodoList({ todos, onToggle, onDelete, onEdit }: Props){
  if(!todos.length) return <p className="empty">No tasks yet. Add one!</p>;
  return (
    <ul className="todo-list">
      {todos.map(t=>(
        <TodoItem key={t.id} todo={t} onToggle={onToggle} onDelete={onDelete} onEdit={onEdit}/>
      ))}
    </ul>
  );
}
