import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { INSTAGRAM } from '@/content';
import { clear, selectOrder } from '@/store';
import Counter from './Counter';

const asText = ({ lines, total }, note) =>
  ['Hi Mr. Sushi! I would like to order:', ...lines.map((l) => `${l.count} × ${l.name} ($${l.count * l.price})`), `Total: $${total}`, note.trim() && `Note: ${note.trim()}`]
    .filter(Boolean)
    .join('\n');

// Title is the heading level; menuLink is where an empty ticket sends people.
export default function Order({ banner, children, Title = 'h2', menuLink = <a className="btn" href="#menu">Choose from the menu</a> }) {
  const order = useSelector(selectOrder);
  const dispatch = useDispatch();
  const [note, setNote] = useState('');
  const [status, setStatus] = useState('');
  const message = asText(order, note);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(message);
      setStatus('Order copied. Paste it into the Instagram chat.');
    } catch {
      setStatus('Your browser blocked copying. Select the message above and copy it.');
    }
  };

  return (
    <section id="order" className="order">
      {banner}
      <div className="wrap order-grid">
        <div>
          <Title>Send your order on Instagram</Title>
          <p>Copy your list, open our chat and paste it. We reply there to agree on delivery or pickup.</p>
          <a className="handle" href={INSTAGRAM.url} target="_blank" rel="noreferrer">{INSTAGRAM.handle}</a>
          {children}
        </div>
        <div className="ticket">
          <h3>Your order</h3>
          {order.count === 0 ? (
            <>
              <p>Nothing here yet. Add a roll or a set and it appears on this ticket.</p>
              {menuLink}
            </>
          ) : (
            <>
              <ul>
                {order.lines.map((l) => (
                  <li key={l.id}>
                    <span>{l.name}</span>
                    <Counter item={l} />
                    <b>${l.count * l.price}</b>
                  </li>
                ))}
              </ul>
              <p className="total"><span>Total</span><b>${order.total}</b></p>
              <label htmlFor="note">Note, such as allergies or a time</label>
              <textarea id="note" rows="2" maxLength="300" value={note} onChange={(e) => setNote(e.target.value)} />
              <div className="actions">
                <button type="button" className="btn" onClick={copy}>Copy order</button>
                <a className="btn line" href={INSTAGRAM.message} target="_blank" rel="noreferrer">Open Instagram chat</a>
              </div>
              <button type="button" className="plain" onClick={() => { dispatch(clear()); setNote(''); setStatus(''); }}>Clear order</button>
              {status.startsWith('Your browser') && <pre>{message}</pre>}
            </>
          )}
          <p className="status" role="status">{order.count > 0 && status}</p>
        </div>
      </div>
    </section>
  );
}
