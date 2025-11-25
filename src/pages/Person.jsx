import { BreadCrumb } from "primereact/breadcrumb";
import React, { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Skeleton } from "primereact/skeleton";
import { Toast } from "primereact/toast";
import { Card } from "primereact/card";
import { ProgressBar } from "primereact/progressbar";
import { Button } from "primereact/button";
import { Panel } from "primereact/panel";

const Person = () => {
  const { id } = useParams();
  const toast = useRef(null);
  const navigate = useNavigate();

  const items = [{ label: `${id}` }];
  const home = {
    label: "All logs",
    command: () => navigate("/agents"),
  };

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await fetch(
        `https://geet-call-backend.onrender.com/docs?doc_id=${id}`
      );
      const json = await res.json();

      if (json.success) {
        setData(json.response);
      } else {
        throw new Error(json.response || "No Data Found");
      }
    } catch (error) {
      toast.current.show({
        severity: "error",
        summary: "Error",
        detail: "Error occurred while fetching call details. Please refresh.",
        life: 3000,
      });
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, [])
  
  const calculateAvgScore = () => {
    const scores = Object.values(data.analysis.Individual_Scores || {});
    if (scores.length === 0) return 0;

    const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
    return Math.round(avg); // integer
  };

  const LoadingSkeleton = () => (
    <div className="space-y-6 p-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Skeleton height="120px" borderRadius="12px" />
        <Skeleton height="120px" borderRadius="12px" />
        <Skeleton height="120px" borderRadius="12px" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Skeleton height="400px" borderRadius="12px" />
        <Skeleton height="400px" borderRadius="12px" />
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Toast ref={toast} />
        <div className="bg-white shadow-sm border-b px-6 py-4">
          <BreadCrumb
            model={items}
            home={home}
            className="border-none bg-transparent"
          />
        </div>
        <LoadingSkeleton />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Toast ref={toast} />
        <div className="text-center">
          <i className="pi pi-exclamation-triangle text-6xl text-gray-400 mb-4"></i>
          <h2 className="text-xl font-semibold text-gray-600 mb-2">
            No Data Available
          </h2>
          <p className="text-gray-500 mb-4">Unable to load call report data</p>
          <Button
            label="Go Back"
            icon="pi pi-arrow-left"
            onClick={() => navigate("/agents")}
            className="p-button-outlined"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Toast ref={toast} />

      {/* Header */}
      <div className="bg-white border-b px-6 py-4 flex w-full justify-between">
        <BreadCrumb model={items} home={home} className="bg-transparent" />
        <Button
          icon="pi pi-refresh"
          onClick={fetchData}
          className="p-button-outlined p-button-sm"
        />
      </div>

      <div className="p-6">
        {/* Score */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <Card className="text-center bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
            <div className="p-4">
              <i className="pi pi-star-fill text-3xl text-blue-600 mb-2"></i>
              <h3 className="text-3xl font-bold text-blue-900">
                {calculateAvgScore()}/10
              </h3>
              <p className="text-blue-700 font-medium">Overall Score</p>
            </div>
          </Card>

          <Card className="text-center bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
            <div className="p-4">
              <i className="pi pi-flag text-3xl text-purple-600 mb-2"></i>
              <h3 className="text-xl font-bold text-purple-900 capitalize">
                {data.analysis.Call_Label}
              </h3>
              <p className="text-purple-700 font-medium">Call Label</p>
            </div>
          </Card>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
          {/* LEFT COLUMN */}
          <div className="xl:col-span-2 space-y-6">
            {/* Call Info */}
            <Card title="Call Information" className="shadow-sm">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-400">
                    Agent
                  </label>
                  <p className="mt-1 text-gray-900 font-medium">
                    {data.agent_name}
                  </p>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-400">
                    Patient
                  </label>
                  <p className="mt-1 text-gray-900 font-medium">
                    {data.patient_name}
                  </p>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-400">
                    Phone
                  </label>
                  <p className="mt-1 text-gray-900 font-medium">
                    {data.agent_phone_number}
                  </p>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-400">
                    Date
                  </label>
                  <p className="mt-1 text-gray-900 font-medium">
                    {new Date(data.created_at).toLocaleString()}
                  </p>
                </div>
              </div>
            </Card>

            {/* Analysis */}
            <Card title="Call Analysis" className="shadow-sm">
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-600 block mb-2">
                    Call Summary
                  </label>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p className="text-gray-900">
                      {data.analysis.Call_summary}
                    </p>
                  </div>
                </div>

                {/* Improvements */}
                <Card title="Areas for Improvement" className="shadow-sm">
                  <div className="space-y-3">
                    {data.analysis.Improvements?.map((item, idx) => (
                      <div key={idx} className="flex items-start gap-3">
                        <i className="pi pi-exclamation-circle text-red-500 mt-1"></i>
                        <p className="text-gray-700">{item}</p>
                      </div>
                    ))}
                  </div>
                </Card>

                {/* Positives */}
                <Card title="Positive Highlights" className="shadow-sm">
                  <div className="space-y-3">
                    {data.analysis.Positives?.map((item, idx) => (
                      <div key={idx} className="flex items-start gap-3">
                        <i className="pi pi-check-circle text-green-500 mt-1"></i>
                        <p className="text-gray-700">{item}</p>
                      </div>
                    ))}
                  </div>
                </Card>

                {/* Follow Up */}
                {data.analysis.Follow_up_details && (
                  <div className="bg-blue-50 p-4 rounded-lg border-l-4 border-blue-400">
                    <p className="text-blue-900">
                      {data.analysis.Follow_up_details}
                    </p>
                  </div>
                )}
              </div>
            </Card>
          </div>

          {/* RIGHT COLUMN */}
          <div className="space-y-6 col-span-2">
            {/* Transcript */}
            <Panel header="Call Transcript" className="shadow-sm" toggleable>
              <div className="bg-gray-50 border rounded-lg p-4 max-h-96 overflow-y-auto">
                <pre className="text-sm text-gray-800 whitespace-pre-wrap">
                  {data.transcribe}
                </pre>
              </div>
            </Panel>

            {/* Marked Transcript */}
            <Card title="Marked Transcript" className="shadow-sm">
              <div className="bg-gray-50 p-4 rounded-lg max-h-96 overflow-y-auto">
                <pre className="text-sm text-gray-800 whitespace-pre-wrap">
                  {data.analysis.Marked_transcript}
                </pre>
              </div>
            </Card>

            {/* Score Breakdown */}
            <Panel
              header={`Performance Scores (${calculateAvgScore()}/10)`}
              className="shadow-sm"
              toggleable
            >
              <div className="space-y-4">
                {Object.entries(data.analysis.Individual_Scores || {}).map(
                  ([key, value]) => (
                    <div key={key}>
                      <div className="flex justify-between mb-2">
                        <span className="font-medium text-gray-700 capitalize">
                          {key.replace(/_/g, " ")}
                        </span>
                        <span className="font-bold text-gray-900">
                          {value}/10
                        </span>
                      </div>
                      <ProgressBar
                        value={value * 10}
                        className="h-3"
                      />
                    </div>
                  )
                )}
              </div>
            </Panel>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Person;
