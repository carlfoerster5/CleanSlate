import Form from "../components/Form.jsx";

export default function Home() {
  return (
    <main>
      <h1>CleanSlate Appointments</h1>
      <p>Schedule a four-hour appointment for your cleaning job.</p>
      <p>
        Appointments can start Monday through Friday,
        from 8 a.m. through 2 p.m. Central Time.
      </p>
      <Form/>
    </main>
  );
}