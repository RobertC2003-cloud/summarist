"use client";

import { useState } from "react";
import Link from "next/link";
import { AiFillFileText } from "react-icons/ai";
import { BiCrown } from "react-icons/bi";
import { RiArrowDownSLine, RiLeafLine } from "react-icons/ri";
import Footer from "@/components/Footer";
import { auth } from "@/firebase";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { openModal } from "@/redux/modalSlice";

type PlanId = "yearly" | "monthly";

const plans: {
  id: PlanId;
  name: string;
  price: string;
  note: string;
  button: string;
  footnote: string;
}[] = [
  {
    id: "yearly",
    name: "Premium Plus Yearly",
    price: "$99.99/year",
    note: "7-day free trial included",
    button: "Start your free 7-day trial",
    footnote: "Cancel your trial at any time before it ends, and you won't be charged.",
  },
  {
    id: "monthly",
    name: "Premium Monthly",
    price: "$9.99/month",
    note: "No trial included",
    button: "Start your first month",
    footnote: "30-day money back guarantee, no questions asked.",
  },
];

const features = [
  {
    Icon: AiFillFileText,
    text: (
      <>
        <b>Key ideas in few min</b> with many books to read
      </>
    ),
  },
  {
    Icon: BiCrown,
    text: (
      <>
        <b>3 million</b> people growing with Summarist everyday
      </>
    ),
  },
  {
    Icon: RiLeafLine,
    text: (
      <>
        <b>Precise recommendations</b> collections curated by experts
      </>
    ),
  },
];

const faqs = [
  {
    question: "How does the free 7-day trial work?",
    answer:
      "Start your yearly membership with a free 7-day trial. You won't be charged until the trial ends, and you can cancel any time before then. During the trial you get full Premium access to read and listen whenever you like.",
  },
  {
    question: "Can I switch subscriptions from monthly to yearly, or yearly to monthly?",
    answer:
      "While a yearly plan is active, you can't switch to a monthly plan. If you're on a monthly plan, you can move to the yearly plan once your current month ends.",
  },
  {
    question: "What's included in the Premium plan?",
    answer:
      "Premium gives you unlimited access to the full library of book summaries, in text and audio, including every Premium title.",
  },
  {
    question: "Can I cancel during my trial or subscription?",
    answer:
      "Yes. If you cancel before your trial ends, you won't be charged. After that, you can cancel at any time and keep your access until the end of the period you've already paid for.",
  },
];

export default function ChoosePlan() {
  const dispatch = useAppDispatch();
  const { uid, loading: authLoading, plan: currentPlan } = useAppSelector(
    (state) => state.user
  );
  const subscribed = currentPlan !== "basic";

  const [selected, setSelected] = useState<PlanId>("yearly");
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [notice, setNotice] = useState("");
  const [starting, setStarting] = useState(false);

  const plan = plans.find((p) => p.id === selected) ?? plans[0];

  async function handleStart() {
    if (!uid) {
      dispatch(openModal());
      return;
    }

    setStarting(true);
    setNotice("");
    try {
      const token = await auth.currentUser?.getIdToken();
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ plan: selected }),
      });
      const data = await res.json();
      if (!res.ok || !data.url) {
        throw new Error(data.error ?? "Could not start checkout.");
      }
      window.location.href = data.url;
    } catch (err) {
      setNotice(err instanceof Error ? err.message : "Could not start checkout.");
      setStarting(false);
    }
  }

  return (
    <div className="plans">
      <header className="plans__header">
        <Link href="/for-you">
          <img className="plans__logo" src="/assets/logo.png" alt="Summarist" />
        </Link>
      </header>

      <section className="plans__hero">
        <div className="plans__hero-title">
          Get unlimited access to many amazing books to read
        </div>
        <div className="plans__hero-sub">
          Turn ordinary moments into amazing learning opportunities
        </div>
      </section>

      <section className="plans__features">
        {features.map(({ Icon, text }, i) => (
          <div className="plans__feature" key={i}>
            <div className="plans__feature-icon">
              <Icon />
            </div>
            <div className="plans__feature-text">{text}</div>
          </div>
        ))}
      </section>

      <section className="plans__choose">
        <div className="plans__heading">Choose the plan that fits you</div>

        {plans.map((p, i) => (
          <div key={p.id}>
            <button
              type="button"
              className={`plan-card ${selected === p.id ? "plan-card--active" : ""}`}
              onClick={() => {
                setSelected(p.id);
                setNotice("");
              }}
            >
              <span className="plan-card__radio">
                <span className="plan-card__dot"></span>
              </span>
              <span>
                <span className="plan-card__name">{p.name}</span>
                <span className="plan-card__price">{p.price}</span>
                <span className="plan-card__note">{p.note}</span>
              </span>
            </button>
            {i === 0 && <div className="plans__or">or</div>}
          </div>
        ))}

        <div className="plans__cta">
          <button
            className="plans__btn"
            onClick={handleStart}
            disabled={authLoading || starting || subscribed}
          >
            {starting
              ? "Loading..."
              : subscribed
              ? "You're already subscribed"
              : plan.button}
          </button>
          <div className="plans__footnote">{plan.footnote}</div>
          {notice && <div className="plans__notice">{notice}</div>}
        </div>
      </section>

      <section className="faq">
        {faqs.map((faq, i) => (
          <div
            className={`faq__item ${openFaq === i ? "faq__item--open" : ""}`}
            key={faq.question}
          >
            <button
              type="button"
              className="faq__question"
              onClick={() => setOpenFaq(openFaq === i ? null : i)}
            >
              {faq.question}
              <span className="faq__icon">
                <RiArrowDownSLine />
              </span>
            </button>
            {openFaq === i && <div className="faq__answer">{faq.answer}</div>}
          </div>
        ))}
      </section>

      <Footer />
    </div>
  );
}

