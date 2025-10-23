import React, { useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { styles } from './styles/styles';
import { 
  View,
  Text,
  TextInput,
} from 'react-native';


const App = () => {
  const [name, setName] = useState('John Roland'); 
  const [points, setPoints] = useState('5');
  const [notificationCount, setNotificationCount] = useState(3); 

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerContainer}>
        <View style={styles.topRow}>
          <View>
            <Text style={styles.welcomeText}>Hello,</Text>
            <Text style={styles.nameText}>{name}!</Text>
          </View>

          <View style={styles.notificationWrapper}>
            <Text style={styles.bellIcon}>🔔</Text> 
            {notificationCount > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{notificationCount}</Text>
              </View>
            )}
          </View>
        </View>

        <View style={styles.balanceCard}>
          <Text style={styles.balanceLabelText}>Your Balance</Text>
          <View style={styles.pointsContainer}>
            <Text style={styles.pointsAmount}>{points}</Text>
            <Text style={styles.uPointsText}>U-Points</Text>
          </View>
        </View>
      </View>
      
      <View style = {styles.bodyContainer}> 
        <TextInput 
          style = {styles.input}
          placeholder='Search skills or services'
          />
        
        <Text style = {styles.bodySublabel}>Quick Actions</Text>
        <View style={styles.quickActionsContainer}>
          <View style={styles.actionCard}>
  
          </View>
        </View>
      </View>

    </SafeAreaView>
  );
};

export default App;