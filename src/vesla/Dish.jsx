import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { add, remove } from './store';
import { amd, useText } from './text';

export const photo = (id, large) => `/menu/${large ? 'large/' : ''}${id}.webp`;

export function Counter({ dish, wide }) {
  const { t, name } = useText();
  const count = useSelector((s) => s.order[dish.id] ?? 0);
  const dispatch = useDispatch();
  if (!count) {
    return (
      <button type="button" className={wide ? 'btn' : 'plus'} aria-label={t.addOne(name(dish))} onClick={() => dispatch(add(dish.id))}>
        {wide ? t.add : '+'}
      </button>
    );
  }
  return (
    <span className="counter">
      <button type="button" aria-label={t.removeOne(name(dish))} onClick={() => dispatch(remove(dish.id))}>−</button>
      <output>{count}</output>
      <button type="button" aria-label={t.addOne(name(dish))} onClick={() => dispatch(add(dish.id))}>+</button>
    </span>
  );
}

export function Card({ dish, eager }) {
  const { name, size } = useText();
  return (
    <li className="card">
      <Link to={`/menu/${dish.id}`}>
        <img src={photo(dish.page ?? dish.id)} alt="" width="560" height="560" loading={eager ? 'eager' : 'lazy'} />
        <h3>{name(dish)}</h3>
      </Link>
      <p>{size(dish)}</p>
      <div className="card-foot"><b>{amd(dish.price)}</b><Counter dish={dish} /></div>
    </li>
  );
}
