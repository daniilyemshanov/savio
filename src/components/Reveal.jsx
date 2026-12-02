import { motion, useReducedMotion } from "framer-motion";
import styles from "./Reveal.module.css";
import { cx } from "../utils/cx.js";

// Плавное появление блока при прокрутке (вниз и вверх) с помощью framer-motion
export default function Reveal({ children, className = "", delay = 0, y = 34 }) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={cx(styles, className)}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y, scale: 0.98 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: false, amount: 0.12, margin: "0px 0px -24px 0px" }}
      transition={{
        duration: 0.55,
        delay: delay / 1000,
        ease: [0.16, 1, 0.3, 1],
      }}
      className={cx(styles, className)}
    >
      {children}
    </motion.div>
  );
}
