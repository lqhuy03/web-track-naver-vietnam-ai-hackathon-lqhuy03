import { useTodos } from "../state/TodoContext";
import TodoInput from "../components/TodoInput";
import TodoList from "../components/TodoList";

export default function ListView(){
  const { todos, addTodo, toggleTodo, deleteTodo, editTodo } = useTodos();
  return (
    <>
      <TodoInput onAdd={(title, due, est)=>addTodo(title, due, est)} />
      <TodoList
        todos={todos}
        onToggle={toggleTodo}
        onDelete={deleteTodo}
        onEdit={(id,newTitle)=>editTodo(id,{ title:newTitle })}
      />
    </>
  );
}
