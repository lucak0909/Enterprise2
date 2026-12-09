"use client";

import Link from "next/link";
import { useState } from "react";
import styles from "./shift.module.css";

const shifts = [
  {
    time: "16:40",
    caller: "Nessa · Library desk",
    message: "I’ve got Mae here beside me. Your site says Market Street, but I thought the desk moved on Monday. Can you check? Her bus is due in twelve minutes.",
    prompt: "You have one person on duty. Where do they start?",
    choices: [
      { title: "Ring the desk with Mae", cash: 0, result: "Mae catches the bus to the new hall with directions to the side entrance. The old address is still on the directory." },
      { title: "Pay for an urgent directory update", cash: -2000, result: "The desk confirms the move and the new address goes live for every branch. Mae’s bus leaves while Nessa is refreshing the page." },
    ],
  },
  {
    time: "17:05",
    caller: "Dev · Community trustee",
    message: "The council rang back about that dashboard. We’d clear €3,000. They need us to start on Monday, though, and Nessa’s already lined up people at the library to test the directions.",
    prompt: "What do you tell the council?",
    choices: [
      { title: "Take the council booking", cash: 3000, result: "The contract adds €3,000 to the shift budget. Library staff move their session with the developer to next month." },
      { title: "Keep the library session", cash: 0, result: "Library staff keep Monday to test directions with residents who use the bus. The council places its booking elsewhere." },
    ],
  },
  {
    time: "17:45",
    caller: "Sal · Advice desk",
    message: "We close at six and I’ve still got a page of names to ring back. Also, do you know if we’ll have the directions in Irish by Monday? I’ve had two people ask today.",
    prompt: "What can you cover?",
    choices: [
      { title: "Extend tonight’s callback shift", cash: -4000, result: "Advice workers call back residents on tonight’s waiting list before closing. The Irish directions still await a translator." },
      { title: "Get the directions ready in Irish", cash: -1000, result: "A translator arranges to walk the route with someone who takes the bus. Sal leaves the remaining names on the list for Monday." },
    ],
  },
];

const euros = (amount: number) => "€" + amount.toLocaleString("en-IE");

export default function LastBus() {
  const [decisions, setDecisions] = useState<(typeof shifts)[number]["choices"]>([]);
  const latest = decisions.at(-1);
  const balance = decisions.reduce((sum, choice) => sum + choice.cash, 5000);
  const shift = shifts[decisions.length];

  return (
    <article className={styles.game}>
      <Link href="/not-for-profit/economics-and-sustainability">← Economics and sustainability</Link>
      <h1>Last Bus to the Advice Desk</h1>
      <p>You’re running CivicCode’s Friday shift. The core bills are covered. You have €5,000 left to help residents reach a local advice desk and a separate grant earmarked for accessibility and Irish localisation.</p>
      <div className={styles.board}>
        <div className={styles.strip}>
          <span>{shift ? `Friday · Round ${decisions.length + 1} of 3` : "Friday · Shift complete"}</span>
          <strong>{euros(balance)} unrestricted</strong>
        </div>
        <div className={styles.content} aria-live="polite" aria-atomic="true">
          {shift ? <>
            {latest && <p className={styles.receipt}>{latest.result}</p>}
            <p className={styles.sender}>{shift.time} &nbsp; / &nbsp; {shift.caller}</p>
            <blockquote>“{shift.message}”</blockquote>
            <h2>{shift.prompt}</h2>
            {decisions.length === 2 && <p>The grant covers translation. Your €1,000 contribution pays for route checks. The callback shift needs unrestricted money.</p>}
            {shift.choices.map((choice, index) => {
              const short = -(balance + choice.cash);
              return <button key={index} disabled={short > 0} onClick={() => setDecisions([...decisions, choice])}>
                <strong>{choice.title}</strong>
                <small>{short > 0 ? `Short by ${euros(short)}` : choice.cash === 0 ? "No extra spend" : `${choice.cash > 0 ? "+" : "−"}${euros(Math.abs(choice.cash))}`}</small>
              </button>;
            })}
          </> : <>
            <p className={styles.sender}>18:00 &nbsp; / &nbsp; Friday handover</p>
            <h2>What happened to the people on your shift?</h2>
            <ol>{decisions.map((choice) => <li key={choice.title}>{choice.result}</li>)}</ol>
            <p><strong>You have {euros(balance)} left for Monday.</strong> Nessa asks how Friday went. What can you tell her from this handover? What would you still need to ask Mae?</p>
            <button onClick={() => setDecisions([])}>Replay the shift ↻</button>
          </>}
        </div>
      </div>
    </article>
  );
}
