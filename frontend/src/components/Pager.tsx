import type { PageMeta } from '../types';

interface Props {
  meta: PageMeta;
  onChange: (page: number) => void;
}

export default function Pager({ meta, onChange }: Props) {
  const pages = Math.max(1, Math.ceil(meta.total / meta.limit));
  if (pages <= 1) return null;
  return (
    <div className="pager">
      <span>Страница {meta.page} из {pages}, записей: {meta.total}</span>
      <div className="actions">
        <button className="btn" disabled={meta.page <= 1} onClick={() => onChange(meta.page - 1)}>Назад</button>
        <button className="btn" disabled={meta.page >= pages} onClick={() => onChange(meta.page + 1)}>Вперед</button>
      </div>
    </div>
  );
}
