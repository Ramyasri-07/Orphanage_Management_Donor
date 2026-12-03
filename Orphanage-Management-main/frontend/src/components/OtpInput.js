import { useRef } from "react";

export default function OtpInput({ value, onChange, disabled = false }) {
    const refs = useRef([]);
    const digits = Array.from({ length: 6 }, (_, index) => value[index] || "");

    const updateDigit = (index, nextValue) => {
        const digit = String(nextValue || "").replace(/\D/g, "").slice(-1);
        const nextDigits = [...digits];
        nextDigits[index] = digit;
        onChange(nextDigits.join(""));

        if (digit && index < 5) {
            refs.current[index + 1]?.focus();
        }
    };

    const handleKeyDown = (event, index) => {
        if (event.key === "Backspace" && !digits[index] && index > 0) {
            refs.current[index - 1]?.focus();
        }

        if (event.key === "ArrowLeft" && index > 0) {
            refs.current[index - 1]?.focus();
        }

        if (event.key === "ArrowRight" && index < 5) {
            refs.current[index + 1]?.focus();
        }
    };

    const handlePaste = (event) => {
        event.preventDefault();
        const pasted = event.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
        onChange(pasted);
        refs.current[Math.min(pasted.length, 5)]?.focus();
    };

    return (
        <div className="hb-otp-input" onPaste={handlePaste}>
            {digits.map((digit, index) => (
                <input
                    key={index}
                    ref={(node) => { refs.current[index] = node; }}
                    aria-label={`Verification digit ${index + 1}`}
                    autoComplete={index === 0 ? "one-time-code" : "off"}
                    disabled={disabled}
                    inputMode="numeric"
                    maxLength="1"
                    pattern="[0-9]"
                    value={digit}
                    onChange={(event) => updateDigit(index, event.target.value)}
                    onKeyDown={(event) => handleKeyDown(event, index)}
                />
            ))}
        </div>
    );
}
