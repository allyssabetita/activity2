import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  Modal,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

type Student = {
  id: string;
  name: string;
  active: boolean;
};

type CustomAlert = {
  visible: boolean;
  title: string;
  message: string;
  type: "message" | "delete";
  studentId?: string;
};

export default function StudentDashboard() {
  const [students, setStudents] = useState<Student[]>([]);
  const [studentName, setStudentName] = useState("");
  const [loading, setLoading] = useState(true);
  const [addModalVisible, setAddModalVisible] = useState(false);

  const [customAlert, setCustomAlert] = useState<CustomAlert>({
    visible: false,
    title: "",
    message: "",
    type: "message",
  });

  const [screenWidth, setScreenWidth] = useState(
    Dimensions.get("window").width
  );

  const isWideScreen = screenWidth >= 700;

  useEffect(() => {
    const timer = setTimeout(() => {
      setStudents([
        { id: "1", name: "Maria Santos", active: true },
        { id: "2", name: "Juan Dela Cruz", active: false },
        { id: "3", name: "Ana Reyes", active: true },
      ]);

      setLoading(false);
    }, 1500);

    const subscription = Dimensions.addEventListener("change", ({ window }) => {
      setScreenWidth(window.width);
    });

    return () => {
      clearTimeout(timer);
      subscription.remove();
    };
  }, []);

  const activeCount = students.filter((student) => student.active).length;
  const inactiveCount = students.length - activeCount;

  const showMessageAlert = (title: string, message: string) => {
    setCustomAlert({
      visible: true,
      title,
      message,
      type: "message",
    });
  };

  const showDeleteAlert = (id: string) => {
    setCustomAlert({
      visible: true,
      title: "Delete Student",
      message: "Are you sure you want to delete this student?",
      type: "delete",
      studentId: id,
    });
  };

  const closeAlert = () => {
    setCustomAlert({
      visible: false,
      title: "",
      message: "",
      type: "message",
    });
  };

  const addStudent = () => {
    if (studentName.trim() === "") {
      showMessageAlert("Invalid Input", "Please enter a student name.");
      return;
    }

    const newStudent: Student = {
      id: Date.now().toString(),
      name: studentName.trim(),
      active: true,
    };

    setStudents([...students, newStudent]);
    setStudentName("");
    setAddModalVisible(false);

    showMessageAlert("Student Added", "The student was saved successfully.");
  };

  const deleteStudent = () => {
    if (!customAlert.studentId) {
      return;
    }

    setStudents((currentStudents) =>
      currentStudents.filter((student) => student.id !== customAlert.studentId)
    );

    closeAlert();
  };

  const toggleActiveStatus = (id: string) => {
    setStudents(
      students.map((student) =>
        student.id === id
          ? { ...student, active: !student.active }
          : student
      )
    );
  };

  const closeAddModal = () => {
    setStudentName("");
    setAddModalVisible(false);
  };

  const renderStudent = ({ item }: { item: Student }) => {
    return (
      <View style={styles.studentCard}>
        <View style={styles.avatarCircle}>
          <Text style={styles.avatarText}>{item.name.charAt(0)}</Text>
        </View>

        <View style={styles.studentInfo}>
          <Text style={styles.studentName}>{item.name}</Text>

          <View
            style={[
              styles.statusBadge,
              item.active ? styles.activeBadge : styles.inactiveBadge,
            ]}
          >
            <Text
              style={[
                styles.statusText,
                item.active ? styles.activeText : styles.inactiveText,
              ]}
            >
              {item.active ? "Active" : "Inactive"}
            </Text>
          </View>
        </View>

        <View style={styles.actions}>
          <Switch
            value={item.active}
            onValueChange={() => toggleActiveStatus(item.id)}
          />

          <TouchableOpacity
            style={styles.deleteButton}
            onPress={() => showDeleteAlert(item.id)}
          >
            <Text style={styles.deleteButtonText}>Delete</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#14b8a6" />
        <Text style={styles.loadingText}>Preparing student dashboard...</Text>
      </View>
    );
  }

  return (
    <View style={styles.page}>
      <View style={[styles.container, isWideScreen && styles.wideContainer]}>
        <View style={styles.headerCard}>
          <Text style={styles.headerSmallText}>Welcome back</Text>
          <Text style={styles.title}>Student Dashboard</Text>
          <Text style={styles.subtitle}>
            Track your students and manage their active status.
          </Text>

          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Text style={styles.statNumber}>{students.length}</Text>
              <Text style={styles.statLabel}>Total</Text>
            </View>

            <View style={styles.statBox}>
              <Text style={styles.statNumber}>{activeCount}</Text>
              <Text style={styles.statLabel}>Active</Text>
            </View>

            <View style={styles.statBox}>
              <Text style={styles.statNumber}>{inactiveCount}</Text>
              <Text style={styles.statLabel}>Inactive</Text>
            </View>
          </View>
        </View>

        <TouchableOpacity
          style={styles.openModalButton}
          onPress={() => setAddModalVisible(true)}
        >
          <Text style={styles.openModalButtonText}>+ Add New Student</Text>
        </TouchableOpacity>

        <FlatList
          data={students}
          keyExtractor={(item) => item.id}
          renderItem={renderStudent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <Text style={styles.emptyText}>No students added yet.</Text>
          }
        />

        <Modal
          visible={addModalVisible}
          transparent={true}
          animationType="slide"
          onRequestClose={closeAddModal}
        >
          <View style={styles.modalBackground}>
            <View style={[styles.formModal, isWideScreen && styles.wideModal]}>
              <Text style={styles.modalTitle}>Add Student</Text>
              <Text style={styles.modalSubtitle}>
                Enter the student name below.
              </Text>

              <TextInput
                style={styles.input}
                placeholder="Student name"
                placeholderTextColor="#94a3b8"
                value={studentName}
                onChangeText={setStudentName}
              />

              <View style={styles.modalButtons}>
                <TouchableOpacity
                  style={styles.cancelButton}
                  onPress={closeAddModal}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.saveButton} onPress={addStudent}>
                  <Text style={styles.saveButtonText}>Save Student</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

        <Modal
          visible={customAlert.visible}
          transparent={true}
          animationType="fade"
          onRequestClose={closeAlert}
        >
          <View style={styles.alertOverlay}>
            <View style={styles.alertBox}>
              <Text style={styles.alertTitle}>{customAlert.title}</Text>

              <Text style={styles.alertMessage}>{customAlert.message}</Text>

              {customAlert.type === "delete" ? (
                <View style={styles.alertButtonRow}>
                  <TouchableOpacity onPress={closeAlert}>
                    <Text style={styles.alertCancelText}>CANCEL</Text>
                  </TouchableOpacity>

                  <TouchableOpacity onPress={deleteStudent}>
                    <Text style={styles.alertDeleteText}>DELETE</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <View style={styles.alertButtonRow}>
                  <TouchableOpacity onPress={closeAlert}>
                    <Text style={styles.alertOkText}>OK</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          </View>
        </Modal>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: "#e0f2f1",
  },

  container: {
    flex: 1,
    padding: 20,
    paddingTop: 55,
  },

  wideContainer: {
    paddingHorizontal: 120,
  },

  headerCard: {
    backgroundColor: "#0f766e",
    borderRadius: 24,
    padding: 22,
    marginBottom: 18,
  },

  headerSmallText: {
    color: "#ccfbf1",
    fontSize: 14,
    marginBottom: 6,
  },

  title: {
    fontSize: 30,
    fontWeight: "bold",
    color: "#ffffff",
  },

  subtitle: {
    color: "#d1fae5",
    fontSize: 15,
    marginTop: 8,
    marginBottom: 18,
  },

  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  statBox: {
    flex: 1,
    backgroundColor: "rgba(255, 255, 255, 0.16)",
    padding: 12,
    borderRadius: 16,
    alignItems: "center",
    marginHorizontal: 4,
  },

  statNumber: {
    color: "#ffffff",
    fontSize: 22,
    fontWeight: "bold",
  },

  statLabel: {
    color: "#ccfbf1",
    fontSize: 12,
    marginTop: 3,
  },

  openModalButton: {
    backgroundColor: "#14b8a6",
    padding: 15,
    borderRadius: 16,
    alignItems: "center",
    marginBottom: 18,
  },

  openModalButtonText: {
    color: "#ffffff",
    fontWeight: "bold",
    fontSize: 16,
  },

  studentCard: {
    backgroundColor: "#ffffff",
    padding: 16,
    borderRadius: 20,
    marginBottom: 14,
    flexDirection: "row",
    alignItems: "center",
    shadowColor: "#000000",
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },

  avatarCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#ccfbf1",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },

  avatarText: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#0f766e",
  },

  studentInfo: {
    flex: 1,
  },

  studentName: {
    fontSize: 17,
    fontWeight: "700",
    color: "#0f172a",
    marginBottom: 6,
  },

  statusBadge: {
    alignSelf: "flex-start",
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 20,
  },

  activeBadge: {
    backgroundColor: "#dcfce7",
  },

  inactiveBadge: {
    backgroundColor: "#fee2e2",
  },

  statusText: {
    fontSize: 12,
    fontWeight: "700",
  },

  activeText: {
    color: "#15803d",
  },

  inactiveText: {
    color: "#b91c1c",
  },

  actions: {
    alignItems: "center",
  },

  deleteButton: {
    backgroundColor: "#fee2e2",
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 12,
    marginTop: 8,
  },

  deleteButtonText: {
    color: "#b91c1c",
    fontWeight: "bold",
    fontSize: 12,
  },

  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#e0f2f1",
  },

  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: "#0f766e",
    fontWeight: "600",
  },

  emptyText: {
    textAlign: "center",
    color: "#64748b",
    marginTop: 30,
    fontSize: 16,
  },

  modalBackground: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.55)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },

  formModal: {
    width: "100%",
    backgroundColor: "#ffffff",
    padding: 24,
    borderRadius: 24,
  },

  wideModal: {
    width: "45%",
  },

  modalTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#0f172a",
    textAlign: "center",
  },

  modalSubtitle: {
    fontSize: 14,
    color: "#64748b",
    textAlign: "center",
    marginTop: 6,
    marginBottom: 18,
  },

  input: {
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 14,
    padding: 14,
    fontSize: 16,
    marginBottom: 18,
    color: "#0f172a",
  },

  modalButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  cancelButton: {
    flex: 1,
    backgroundColor: "#f1f5f9",
    padding: 14,
    borderRadius: 14,
    alignItems: "center",
    marginRight: 8,
  },

  saveButton: {
    flex: 1,
    backgroundColor: "#14b8a6",
    padding: 14,
    borderRadius: 14,
    alignItems: "center",
    marginLeft: 8,
  },

  cancelButtonText: {
    color: "#475569",
    fontWeight: "bold",
    fontSize: 15,
  },

  saveButtonText: {
    color: "#ffffff",
    fontWeight: "bold",
    fontSize: 15,
  },

  alertOverlay: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.55)",
    justifyContent: "center",
    alignItems: "center",
    padding: 25,
  },

  alertBox: {
    width: "100%",
    maxWidth: 330,
    backgroundColor: "#ffffff",
    paddingTop: 22,
    paddingHorizontal: 22,
    paddingBottom: 16,
    borderRadius: 18,
    elevation: 10,
  },

  alertTitle: {
    fontSize: 19,
    fontWeight: "bold",
    color: "#0f172a",
    marginBottom: 10,
  },

  alertMessage: {
    fontSize: 15,
    color: "#475569",
    marginBottom: 30,
  },

  alertButtonRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
  },

  alertCancelText: {
    color: "#64748b",
    fontSize: 13,
    fontWeight: "bold",
    marginRight: 25,
    letterSpacing: 1,
  },

  alertDeleteText: {
    color: "#dc2626",
    fontSize: 13,
    fontWeight: "bold",
    letterSpacing: 1,
  },

  alertOkText: {
    color: "#0f766e",
    fontSize: 13,
    fontWeight: "bold",
    letterSpacing: 1,
  },
});