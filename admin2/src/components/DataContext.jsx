import React, { createContext, useState, useCallback } from "react";
import axios from "axios";

export const DataContext = createContext();


export const DataProvider = ({ children }) => {
  const [internships, setInternships] = useState([]);
  const [students, setStudents] = useState([]);
  const [placements, setPlacements] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchInternships = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/internships`, {
        headers: { "Content-Type": "application/json" },
      });
      if (response.status !== 200) {
        throw new Error(`Error: ${response.status} - ${response.data.message || "Failed to fetch internships"}`);
      }
      setInternships(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.error("Fetch internships error:", err.message);
      setError(err.message);
      setInternships([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchStudents = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/students`, {
        headers: { "Content-Type": "application/json" },
      });
      if (response.status !== 200) {
        throw new Error(`Error: ${response.status} - ${response.data.message || "Failed to fetch students"}`);
      }
      setStudents(Array.isArray(response.data.data) ? response.data.data : []);
    } catch (err) {
      console.error("Fetch students error:", err.message);
      setError(err.message);
      setStudents([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchPlacements = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/placements`, {
        headers: { "Content-Type": "application/json" },
      });
      if (response.status !== 200) {
        const contentType = response.headers.get("content-type");
        if (contentType && contentType.includes("application/json")) {
          const errorData = await response.json();
          throw new Error(`Failed to fetch placement data: ${errorData.error}`);
        } else {
          const text = await response.text();
          throw new Error(`Non-JSON response: ${text}`);
        }
      }
      const data = await response.data;
      if (data.success && Array.isArray(data.data)) {
        setPlacements(data.data);
      } else {
        throw new Error("Invalid data format from API");
      }
    } catch (err) {
      console.error("Fetch placements error:", err.message);
      setError(err.message);
      setPlacements([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Update functions for components to modify state
  const updateInternship = useCallback((updatedInternship) => {
    setInternships((prev) =>
      prev.map((item) =>
        item.id === updatedInternship.id ? updatedInternship : item
      )
    );
  }, []);

  const addInternship = useCallback((newInternship) => {
    setInternships((prev) => [...prev, newInternship]);
  }, []);

  const deleteInternship = useCallback((id) => {
    setInternships((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const updateStudent = useCallback((updatedStudent) => {
    setStudents((prev) =>
      prev.map((item) =>
        item.id === updatedStudent.id ? updatedStudent : item
      )
    );
  }, []);

  const addStudent = useCallback((newStudent) => {
    setStudents((prev) => [...prev, newStudent]);
  }, []);

  const deleteStudent = useCallback((id) => {
    setStudents((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const updatePlacement = useCallback((updatedPlacement) => {
    setPlacements((prev) =>
      prev.map((item) =>
        item.id === updatedPlacement.id ? updatedPlacement : item
      )
    );
  }, []);

  const addPlacement = useCallback((newPlacement) => {
    setPlacements((prev) => [...prev, newPlacement]);
  }, []);

  const deletePlacement = useCallback((id) => {
    setPlacements((prev) => prev.filter((item) => item.id !== id));
  }, []);

  return (
    <DataContext.Provider
      value={{
        internships,
        students,
        placements,
        isLoading,
        error,
        fetchInternships,
        fetchStudents,
        fetchPlacements,
        updateInternship,
        addInternship,
        deleteInternship,
        updateStudent,
        addStudent,
        deleteStudent,
        updatePlacement,
        addPlacement,
        deletePlacement,
      }}
    >
      {children}
    </DataContext.Provider>
  );
};