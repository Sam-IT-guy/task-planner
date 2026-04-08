import { useState, useRef, useEffect } from 'react';

export default function InlineTaskAdd({ onAdd, onCancel }) {
  const [title, setTitle] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  function handleSubmit(e) {
    e.preventDefault();
    if (!title.trim()) return;
    onAdd({ title: title.trim() });
    setTitle('');
  }

  function handleKeyDown(e) {
    if (e.key === 'Escape') onCancel();
  }

  return (
    <form className="inline-task-add" onSubmit={handleSubmit}>
      <input
        ref={inputRef}
        className="inline-task-input"
        value={title}
        onChange={e => setTitle(e.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={() => { if (!title.trim()) onCancel(); }}
        placeholder="Task name"
      />
    </form>
  );
}
