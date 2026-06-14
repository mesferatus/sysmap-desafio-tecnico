

import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';


interface ContainerProps {
    children?: React.ReactNode;
}

export default function Container({ children }: ContainerProps) {
    return (
        <SafeAreaView style={styles.container}>
            {
                children
            }
        </SafeAreaView>
    );
}


const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: 'gray',
        paddingTop: 35,
    }
});