import { useDispatch, useSelector } from 'react-redux';
import { add, remove } from '@/store';

export default function Counter({ item }) {
  const count = useSelector((s) => s.order[item.id] ?? 0);
  const dispatch = useDispatch();
  // One stable "add" button in both states keeps keyboard focus when the counter opens.
  return (
    <div className="counter" data-open={count > 0 || undefined}>
      {count > 0 && (
        <>
          <button type="button" onClick={() => dispatch(remove(item.id))} aria-label={`Remove one ${item.name}`}>−</button>
          <output aria-label={`${count} in your order`}>{count}</output>
        </>
      )}
      <button key="add" type="button" onClick={() => dispatch(add(item.id))} aria-label={count ? `Add one more ${item.name}` : `Add ${item.name} to your order`}>
        {count ? '+' : 'Add'}
      </button>
    </div>
  );
}
