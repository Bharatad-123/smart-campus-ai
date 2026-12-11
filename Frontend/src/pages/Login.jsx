import LoginScene from "./LoginScene";
import LoginForm from "./LoginForm";

export default function Login() {
  return (
    <div className="login-stage">
      <LoginScene />
      <div className="login-layer">
        <LoginForm />
      </div>
      <p className="login-caption">Attendance, marks, fees and timetable in one place.</p>
    </div>
  );
}
