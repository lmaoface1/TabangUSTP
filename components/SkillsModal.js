import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import styles from '../styles/skillsModalStyles';

export default function SkillsModal({
  visible,
  onClose,
  userSkills,
  allSkills,
  onAddSkill,
  onRemoveSkill,
}) {
  const [loading, setLoading] = useState(false);

  const userSkillIds = userSkills.map(us => us.skills.id);

  const handleAddSkill = async (skillId) => {
    setLoading(true);
    await onAddSkill(skillId);
    setLoading(false);
  };

  const handleRemoveSkill = async (userSkillId) => {
    setLoading(true);
    await onRemoveSkill(userSkillId);
    setLoading(false);
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Manage Skills</Text>
            <TouchableOpacity onPress={onClose}>
              <Text style={styles.closeButton}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            <Text style={styles.sectionTitle}>Your Skills</Text>
            {userSkills.length > 0 ? (
              <View style={styles.skillsGrid}>
                {userSkills.map((us) => (
                  <TouchableOpacity
                    key={us.id}
                    style={styles.skillBadgeActive}
                    onPress={() => handleRemoveSkill(us.id)}
                    disabled={loading}
                  >
                    <Text style={styles.skillTextActive}>{us.skills.name}</Text>
                    <Text style={styles.removeIcon}>✕</Text>
                  </TouchableOpacity>
                ))}
              </View>
            ) : (
              <Text style={styles.emptyText}>No skills added yet. Select from below to add.</Text>
            )}

            <View style={styles.divider} />

            <Text style={styles.sectionTitle}>Available Skills</Text>
            <View style={styles.skillsGrid}>
              {allSkills
                .filter(skill => !userSkillIds.includes(skill.id))
                .map((skill) => (
                  <TouchableOpacity
                    key={skill.id}
                    style={styles.skillBadge}
                    onPress={() => handleAddSkill(skill.id)}
                    disabled={loading}
                  >
                    <Text style={styles.skillText}>{skill.name}</Text>
                    <Text style={styles.addIcon}>+</Text>
                  </TouchableOpacity>
                ))}
            </View>
          </ScrollView>

          {loading && (
            <View style={styles.loadingOverlay}>
              <ActivityIndicator size="large" color="#FFC107" />
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
}