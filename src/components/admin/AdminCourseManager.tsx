"use client";

import { useState, useTransition } from "react";
import { createCourse, deleteCourse } from "@/actions/admin";
import { Trash2, Plus, X } from "lucide-react";
import AnimatedDropdown from "@/components/ui/AnimatedDropdown";

type Course = {
  id: string;
  code: string;
  title: string;
  credits: number;
  level: number;
  type: string;
  program: string;
  semester: number;
  lecturerId?: string | null;
};

type Advisor = {
  id: string;
  name: string;
};

export default function AdminCourseManager({
  initialCourses,
  advisors,
}: {
  initialCourses: Course[];
  advisors: Advisor[];
}) {
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState<{
    text: string;
    type: "error" | "success";
  } | null>(null);
  const [courseToDelete, setCourseToDelete] = useState<string | null>(null);

  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    startTransition(async () => {
      setMessage(null);
      const res = await createCourse(formData);
      if (res.error) {
        setMessage({ text: res.error, type: "error" });
      } else {
        setMessage({ text: "Course added successfully!", type: "success" });
        // @ts-ignore
        e.target.reset();
      }
    });
  };

  const handleDelete = async () => {
    if (!courseToDelete) return;

    startTransition(async () => {
      setMessage(null);
      const res = await deleteCourse(courseToDelete);
      if (res.error) {
        setMessage({ text: res.error, type: "error" });
      } else {
        setMessage({ text: "Course deleted successfully.", type: "success" });
      }
      setCourseToDelete(null);
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', marginTop: '1rem', marginBottom: '0.5rem' }}>
      
      {/* Delete Confirmation Modal */}
      {courseToDelete && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div className="animate-spring" style={{ background: 'var(--glass-bg)', padding: '2rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)', width: '400px', maxWidth: '90vw' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h3 style={{ margin: 0, color: 'var(--danger)' }}>Confirm Deletion</h3>
              <button onClick={() => setCourseToDelete(null)} style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', lineHeight: 1.5 }}>
              Are you sure you want to delete this course? It will permanently remove it from the catalog.
            </p>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
              <button onClick={() => setCourseToDelete(null)} className="btn btn-secondary" style={{ padding: '0.5rem 1rem' }}>
                Cancel
              </button>
              <button onClick={handleDelete} disabled={isPending} className="btn" style={{ padding: '0.5rem 1rem', background: 'var(--danger)', color: 'white', border: 'none' }}>
                {isPending ? 'Deleting...' : 'Yes, Delete Course'}
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Create Course Form */}
      <div
        style={{
          background: "var(--glass-bg)",
          padding: "1.5rem",
          borderRadius: "var(--radius-lg)",
          border: "1px solid var(--border-color)",
          height: "fit-content",
        }}
      >
        <h3 style={{ marginBottom: "1.5rem" }}>Add New Course</h3>

        {message && (
          <div
            style={{
              padding: "0.75rem",
              borderRadius: "var(--radius-md)",
              marginBottom: "1rem",
              background:
                message.type === "success"
                  ? "var(--success-light, #d1fae5)"
                  : "var(--danger-light, #fee2e2)",
              color:
                message.type === "success"
                  ? "var(--success, #065f46)"
                  : "var(--danger, #991b1b)",
              fontSize: "0.9rem",
            }}
          >
            {message.text}
          </div>
        )}

        <form
          onSubmit={handleCreate}
          style={{ display: "flex", flexDirection: "column", gap: "1rem" }}
        >
          <div>
            <label
              style={{
                display: "block",
                fontSize: "0.85rem",
                marginBottom: "0.25rem",
                color: "var(--text-secondary)",
              }}
            >
              Course Code
            </label>
            <input
              name="code"
              required
              placeholder="e.g. CSCD 411"
              style={{
                width: "100%",
                padding: "0.75rem",
                borderRadius: "var(--radius-md)",
                border: "1px solid var(--border-color)",
                background: "var(--bg-primary)",
                color: "var(--text-primary)",
              }}
            />
          </div>

          <div>
            <label
              style={{
                display: "block",
                fontSize: "0.85rem",
                marginBottom: "0.25rem",
                color: "var(--text-secondary)",
              }}
            >
              Course Title
            </label>
            <input
              name="title"
              required
              placeholder="e.g. Machine Learning"
              style={{
                width: "100%",
                padding: "0.75rem",
                borderRadius: "var(--radius-md)",
                border: "1px solid var(--border-color)",
                background: "var(--bg-primary)",
                color: "var(--text-primary)",
              }}
            />
          </div>

          <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
            <div style={{ flex: '1 1 200px' }}>
              <label
                style={{
                  display: "block",
                  fontSize: "0.85rem",
                  marginBottom: "0.25rem",
                  color: "var(--text-secondary)",
                }}
              >
                Credits
              </label>
              <input
                name="credits"
                type="number"
                min="1"
                max="6"
                defaultValue="3"
                required
                style={{
                  width: "100%",
                  padding: "0.75rem",
                  borderRadius: "var(--radius-md)",
                  border: "1px solid var(--border-color)",
                  background: "var(--bg-primary)",
                  color: "var(--text-primary)",
                }}
              />
            </div>
            <div style={{ flex: '1 1 200px' }}>
              <label
                style={{
                  display: "block",
                  fontSize: "0.85rem",
                  marginBottom: "0.25rem",
                  color: "var(--text-secondary)",
                }}
              >
                Level
              </label>
              <AnimatedDropdown
                name="level"
                required
                options={[
                  { label: "Level 100", value: "100" },
                  { label: "Level 200", value: "200" },
                  { label: "Level 300", value: "300" },
                  { label: "Level 400", value: "400" },
                ]}
              />
            </div>
          </div>

          <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
            <div style={{ flex: '1 1 200px' }}>
              <label
                style={{
                  display: "block",
                  fontSize: "0.85rem",
                  marginBottom: "0.25rem",
                  color: "var(--text-secondary)",
                }}
              >
                Course Type
              </label>
              <AnimatedDropdown
                name="type"
                required
                options={[
                  { label: "CORE", value: "CORE" },
                  { label: "ELECTIVE", value: "ELECTIVE" },
                ]}
              />
            </div>
            <div style={{ flex: '1 1 200px' }}>
              <label
                style={{
                  display: "block",
                  fontSize: "0.85rem",
                  marginBottom: "0.25rem",
                  color: "var(--text-secondary)",
                }}
              >
                Lecturer / Advisor
              </label>
              <AnimatedDropdown
                name="lecturerId"
                placeholder="-- No Lecturer --"
                options={[
                  { label: "-- No Lecturer --", value: "" },
                  ...advisors.map(adv => ({ label: adv.name, value: adv.id }))
                ]}
              />
            </div>
          </div>

          <div style={{ display: "flex", gap: "1rem", marginTop: "1rem", flexWrap: "wrap" }}>
            <div style={{ flex: '1 1 200px' }}>
              <label
                style={{
                  display: "block",
                  fontSize: "0.85rem",
                  marginBottom: "0.25rem",
                  color: "var(--text-secondary)",
                }}
              >
                Academic Program
              </label>
              <AnimatedDropdown
                name="program"
                required
                options={[
                  { label: "BSc Computer Science", value: "BSc Computer Science" },
                  { label: "BA Information Studies", value: "BA Information Studies" },
                  { label: "BSc Business Administration", value: "BSc Business Administration" },
                  { label: "BSc Information Technology", value: "BSc Information Technology" },
                  { label: "BSc Engineering", value: "BSc Engineering" },
                  { label: "LLB Law", value: "LLB Law" },
                  { label: "BA Political Science", value: "BA Political Science" },
                  { label: "BSc Nursing", value: "BSc Nursing" },
                  { label: "BA Economics", value: "BA Economics" },
                  { label: "BSc Psychology", value: "BSc Psychology" },
                ]}
              />
            </div>

            <div style={{ flex: '1 1 200px' }}>
              <label
                style={{
                  display: "block",
                  fontSize: "0.85rem",
                  marginBottom: "0.25rem",
                  color: "var(--text-secondary)",
                }}
              >
                Semester
              </label>
              <AnimatedDropdown
                name="semester"
                required
                options={[
                  { label: "First Semester", value: "1" },
                  { label: "Second Semester", value: "2" },
                ]}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="btn btn-primary"
            style={{
              marginTop: "1rem",
              display: "flex",
              justifyContent: "center",
              gap: "0.5rem",
              alignItems: "center",
            }}
          >
            <Plus size={18} />
            {isPending ? "Adding..." : "Add Course"}
          </button>
        </form>
      </div>

      {/* Course Catalog Table */}
      <div
        style={{
          background: "var(--glass-bg)",
          padding: "1.5rem",
          borderRadius: "var(--radius-lg)",
          border: "1px solid var(--border-color)",
          overflowX: "auto",
        }}
      >
        <h3 style={{ marginBottom: "1.5rem" }}>Course Catalog</h3>

        {initialCourses.length === 0 ? (
          <p style={{ color: "var(--text-secondary)" }}>
            No courses available in the catalog.
          </p>
        ) : (
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              textAlign: "left",
            }}
          >
            <thead>
              <tr style={{ borderBottom: "2px solid var(--border-color)" }}>
                <th
                  style={{
                    padding: "0.75rem",
                    color: "var(--text-secondary)",
                    fontWeight: 600,
                  }}
                >
                  Code
                </th>
                <th
                  style={{
                    padding: "0.75rem",
                    color: "var(--text-secondary)",
                    fontWeight: 600,
                  }}
                >
                  Title
                </th>
                <th
                  style={{
                    padding: "0.75rem",
                    color: "var(--text-secondary)",
                    fontWeight: 600,
                  }}
                >
                  Level
                </th>
                <th
                  style={{
                    padding: "0.75rem",
                    color: "var(--text-secondary)",
                    fontWeight: 600,
                  }}
                >
                  Credits
                </th>
                <th
                  style={{
                    padding: "0.75rem",
                    color: "var(--text-secondary)",
                    fontWeight: 600,
                  }}
                >
                  Type
                </th>
                <th
                  style={{
                    padding: "0.75rem",
                    color: "var(--text-secondary)",
                    fontWeight: 600,
                  }}
                >
                  Program
                </th>
                <th
                  style={{
                    padding: "0.75rem",
                    color: "var(--text-secondary)",
                    fontWeight: 600,
                  }}
                >
                  Sem
                </th>
                <th
                  style={{
                    padding: "0.75rem",
                    color: "var(--text-secondary)",
                    fontWeight: 600,
                  }}
                >
                  Action
                </th>
              </tr>
            </thead>
            <tbody>
              {initialCourses.map((course) => (
                <tr
                  key={course.id}
                  style={{
                    borderBottom: "1px solid var(--border-color)",
                    transition: "background 0.2s ease",
                  }}
                >
                  <td style={{ padding: "1rem 0.75rem", fontWeight: 600 }}>
                    {course.code}
                  </td>
                  <td style={{ padding: "1rem 0.75rem" }}>{course.title}</td>
                  <td style={{ padding: "1rem 0.75rem" }}>{course.level}</td>
                  <td style={{ padding: "1rem 0.75rem" }}>{course.credits}</td>
                  <td style={{ padding: "1rem 0.75rem" }}>
                    <span
                      style={{
                        fontSize: "0.75rem",
                        padding: "0.2rem 0.5rem",
                        background: "var(--bg-primary)",
                        borderRadius: "var(--radius-pill)",
                        color:
                          course.type === "CORE"
                            ? "var(--brand-accent-dark)"
                            : "var(--text-secondary)",
                      }}
                    >
                      {course.type}
                    </span>
                  </td>
                  <td style={{ padding: "1rem 0.75rem" }}>
                    <span
                      style={{
                        fontSize: "0.75rem",
                        padding: "0.2rem 0.5rem",
                        background: "var(--border-color)",
                        borderRadius: "var(--radius-pill)",
                        color: "var(--text-primary)",
                      }}
                    >
                      {course.program}
                    </span>
                  </td>
                  <td style={{ padding: "1rem 0.75rem" }}>{course.semester}</td>
                  <td style={{ padding: "1rem 0.75rem" }}>
                    <button
                      onClick={() => setCourseToDelete(course.id)}
                      disabled={isPending}
                      style={{
                        background: "transparent",
                        border: "none",
                        color: "var(--danger)",
                        cursor: isPending ? "wait" : "pointer",
                      }}
                      title="Delete Course"
                    >
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
