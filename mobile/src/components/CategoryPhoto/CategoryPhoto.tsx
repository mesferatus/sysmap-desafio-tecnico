import { useState } from 'react';
import { Image, ImageStyle, StyleProp, Text } from 'react-native';
import { Category } from '../../types/models';

const fallbackByName: Record<string, any> = {
    running: require('../../assets/images/category-running.png'),
    corrida: require('../../assets/images/category-running.png'),
    futebol: require('../../assets/images/category-running.png'),
    walking: require('../../assets/images/category-walking.png'),
    caminhada: require('../../assets/images/category-walking.png'),
    'meal plan': require('../../assets/images/category-meal.png'),
    refeicao: require('../../assets/images/category-meal.png'),
    cycling: require('../../assets/images/category-cycling.png'),
    ciclismo: require('../../assets/images/category-cycling.png'),
    basquete: require('../../assets/images/category-cycling.png'),
    yoga: require('../../assets/images/category-yoga.png'),
    volei: require('../../assets/images/category-yoga.png'),
    health: require('../../assets/images/category-health.png'),
    saude: require('../../assets/images/category-health.png'),
};

function normalizeName(name?: string) {
    return name
        ?.normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim();
}

function fallbackSource(category: Category) {
    const key = normalizeName(category.name);
    return key ? fallbackByName[key] : undefined;
}

interface Props {
    category: Category;
    style: StyleProp<ImageStyle>;
    fallbackSize?: number;
}

export default function CategoryPhoto({ category, style, fallbackSize = 22 }: Props) {
    const [remoteFailed, setRemoteFailed] = useState(false);
    const localSource = fallbackSource(category);
    const source = category.image && !remoteFailed ? { uri: category.image } : localSource;

    if (!source) {
        return <Text style={{ fontSize: fallbackSize }}>?</Text>;
    }

    return <Image source={source} style={style} onError={() => setRemoteFailed(true)} />;
}
