import React from 'react'
import { useNavigate } from 'react-router'

const UnAthorized = () => {
  const navigate=useNavigate("")
  return (
    <div className="flex items-center justify-center h-[calc(100vh-64px)]">
      <div className="bg-black text-cyan-50 flex flex-col p-4 items-center gap-6 rounded-xl mt-4">
        <div>You Are UnAthorized Here</div>
        <button
          className="bg-red-700 text-2xl text-cyan-50 flex flex-col p-2 items-center gap-6 rounded-xl mt-4"
          onClick={() => {
            navigate("/dashboard");
          }}
        >
          Return Back To DashBoard
        </button>
      </div>
    </div>
  );
}

export default UnAthorized