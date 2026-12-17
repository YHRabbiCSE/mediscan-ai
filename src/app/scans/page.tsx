
"use client";

import { useEffect, useState } from "react";
import API_BASE_URL from "@/lib/api";

type Patient = {
  id: number;
  name: string;
  age: number;
  gender: string;
  phone: string;
};

type Scan = {
  id: number;
  patient_id: number;
  file_name: string;
  file_path: string;
  modality: string;
  status: string;
  analysis_result: string | null;
  uploaded_at: string;
};

export default function ScansPage() {
  const [scans, setScans] = useState<Scan[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);

  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);

  const [patientId, setPatientId] = useState("");
  const [file, setFile] = useState<File | null>(null);

  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // LOAD PATIENTS AND SCANS
  async function loadData() {
    try {
      setLoading(true);
      setError("");

      const [scanResponse, patientResponse] = await Promise.all([
        fetch(`${API_BASE_URL}/scans`),
        fetch(`${API_BASE_URL}/patients`),
      ]);

      if (!scanResponse.ok || !patientResponse.ok) {
        throw new Error("Could not load data from server.");
      }

      const scanData = await scanResponse.json();
      const patientData = await patientResponse.json();

      setScans(scanData);
      setPatients(patientData);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  // UPLOAD SCAN
  async function uploadScan(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!patientId || !file) {
      setError("Please select a patient and an image.");
      return;
    }

    const formData = new FormData();
    formData.append("patient_id", patientId);
    formData.append("file", file);

    try {
      setUploading(true);
      setError("");
      setSuccess("");

      const response = await fetch(
        `${API_BASE_URL}/scans/upload`,
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Scan upload failed.");
      }

      setSuccess("Scan uploaded successfully!");

      setPatientId("");
      setFile(null);
      setShowForm(false);

      await loadData();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Upload failed."
      );
    } finally {
      setUploading(false);
    }
  }

  // DELETE SCAN
  async function deleteScan(scanId: number) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this scan?"
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      const response = await fetch(
        `${API_BASE_URL}/scans/${scanId}`,
        {
          method: "DELETE",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Could not delete scan.");
      }

      setSuccess("Scan deleted successfully!");
      await loadData();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Delete failed."
      );
    }
  }

  // GET PATIENT NAME
  function getPatientName(id: number) {
    const patient = patients.find((p) => p.id === id);
    return patient ? patient.name : `Patient #${id}`;
  }

  // FILTER SCANS
  const filteredScans = scans.filter((scan) => {
    const patientName = getPatientName(scan.patient_id);

    return `${scan.id} ${patientName} ${scan.patient_id} ${scan.file_name} ${scan.modality}`
      .toLowerCase()
      .includes(search.toLowerCase());
  });

  function formatDate(date: string) {
    return new Date(date).toLocaleString();
  }

  return (
    <main className="min-h-screen bg-slate-50 p-6 text-slate-800 md:p-10">
      <div className="mx-auto max-w-7xl">

        {/* HEADER */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="mb-2 text-sm font-medium text-blue-600">
              MediScan AI / Medical Scans
            </p>

            <h1 className="text-3xl font-bold">
              Medical Scans
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Manage and organize medical imaging records.
            </p>
          </div>

          <button
            onClick={() => {
              setShowForm(!showForm);
              setError("");
              setSuccess("");
            }}
            className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-blue-700"
          >
            + Upload New Scan
          </button>
        </div>

        {/* MESSAGES */}
        {error && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-5 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            {success}
          </div>
        )}

        {/* STATISTICS */}
        <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

          <div className="rounded-2xl border bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Total Scans</p>
            <h2 className="mt-2 text-3xl font-bold">
              {scans.length}
            </h2>
          </div>

          <div className="rounded-2xl border bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Uploaded</p>
            <h2 className="mt-2 text-3xl font-bold text-green-600">
              {scans.filter((s) => s.status === "Uploaded").length}
            </h2>
          </div>

          <div className="rounded-2xl border bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">MRI Scans</p>
            <h2 className="mt-2 text-3xl font-bold text-blue-600">
              {scans.filter((s) => s.modality === "MRI").length}
            </h2>
          </div>

          <div className="rounded-2xl border bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Patients</p>
            <h2 className="mt-2 text-3xl font-bold text-purple-600">
              {patients.length}
            </h2>
          </div>

        </div>

        {/* UPLOAD FORM */}
        {showForm && (
          <form
            onSubmit={uploadScan}
            className="mb-6 rounded-2xl border bg-white p-6 shadow-sm"
          >
            <h2 className="mb-5 text-lg font-bold">
              Upload New Medical Scan
            </h2>

            <div className="grid gap-5 md:grid-cols-2">

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-600">
                  Select Patient
                </label>

                <select
                  required
                  value={patientId}
                  onChange={(e) => setPatientId(e.target.value)}
                  className="w-full rounded-lg border p-3 outline-blue-500"
                >
                  <option value="">Choose a patient</option>

                  {patients.map((patient) => (
                    <option
                      key={patient.id}
                      value={patient.id}
                    >
                      {patient.name} (ID: {patient.id})
                    </option>
                  ))}
                </select>

                {patients.length === 0 && (
                  <p className="mt-2 text-xs text-orange-600">
                    No patients found. Add a patient first.
                  </p>
                )}
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-600">
                  Scan Type
                </label>

                <input
                  value="MRI"
                  disabled
                  className="w-full rounded-lg border bg-slate-100 p-3 text-slate-600"
                />
              </div>

              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-medium text-slate-600">
                  Select MRI Image
                </label>

                <input
                  type="file"
                  accept=".png,.jpg,.jpeg,image/png,image/jpeg"
                  required
                  onChange={(e) =>
                    setFile(e.target.files?.[0] || null)
                  }
                  className="w-full rounded-lg border p-3 text-sm"
                />

                <p className="mt-2 text-xs text-slate-400">
                  Accepted formats: JPG, JPEG, PNG. Maximum size: 20 MB.
                </p>

                {file && (
                  <p className="mt-2 text-sm text-green-600">
                    Selected: {file.name}
                  </p>
                )}
              </div>

            </div>

            <div className="mt-6 flex flex-wrap gap-3">

              <button
                type="submit"
                disabled={uploading || patients.length === 0}
                className="rounded-lg bg-blue-600 px-5 py-2.5 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {uploading ? "Uploading..." : "Upload Scan"}
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setFile(null);
                  setPatientId("");
                }}
                className="rounded-lg border px-5 py-2.5"
              >
                Cancel
              </button>

            </div>
          </form>
        )}

        {/* SCAN RECORDS */}
        <section className="overflow-hidden rounded-2xl border bg-white shadow-sm">

          <div className="flex flex-col justify-between gap-4 border-b p-5 sm:flex-row sm:items-center">

            <h2 className="text-lg font-bold">
              Scan Records
            </h2>

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search scans..."
              className="w-full rounded-lg border px-4 py-2.5 text-sm outline-blue-500 sm:max-w-xs"
            />

          </div>

          <div className="overflow-x-auto">

            <table className="w-full text-left text-sm">

              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className="p-4 font-semibold">Scan ID</th>
                  <th className="p-4 font-semibold">Patient</th>
                  <th className="p-4 font-semibold">Patient ID</th>
                  <th className="p-4 font-semibold">File Name</th>
                  <th className="p-4 font-semibold">Type</th>
                  <th className="p-4 font-semibold">Upload Date</th>
                  <th className="p-4 font-semibold">Status</th>
                  <th className="p-4 font-semibold">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">

                {loading ? (
                  <tr>
                    <td colSpan={8} className="p-8 text-center text-slate-500">
                      Loading scans...
                    </td>
                  </tr>
                ) : filteredScans.map((scan) => (

                  <tr key={scan.id} className="hover:bg-slate-50">

                    <td className="p-4 font-medium text-blue-600">
                      SC-{scan.id}
                    </td>

                    <td className="p-4 font-semibold">
                      {getPatientName(scan.patient_id)}
                    </td>

                    <td className="p-4">
                      PT-{scan.patient_id}
                    </td>

                    <td className="max-w-48 truncate p-4">
                      {scan.file_name}
                    </td>

                    <td className="p-4">
                      {scan.modality}
                    </td>

                    <td className="whitespace-nowrap p-4 text-slate-500">
                      {formatDate(scan.uploaded_at)}
                    </td>

                    <td className="p-4">
                      <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                        {scan.status}
                      </span>
                    </td>

                    <td className="p-4">
                      <button
                        onClick={() => deleteScan(scan.id)}
                        className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                      >
                        Delete
                      </button>
                    </td>

                  </tr>

                ))}

                {!loading && filteredScans.length === 0 && (
                  <tr>
                    <td
                      colSpan={8}
                      className="p-8 text-center text-slate-500"
                    >
                      No scans found.
                    </td>
                  </tr>
                )}

              </tbody>
            </table>

          </div>
        </section>

        <p className="mt-6 text-center text-xs text-slate-400">
          MediScan AI · Backend Connected · MRI Image Upload
        </p>

      </div>
    </main>
  );
}
