import React, {JSX, useState} from "react";
import {StyleSheet, Text, View, TouchableOpacity, ScrollView, Alert, KeyboardAvoidingView, Platform} from 'react-native';
import {ShapeType, TriangleDimensions, CalculationHistory} from "./types";
import {shapeConfigs} from "./shapeConfig";
import {InputField} from "./components/InputField";
import {HistoryItem} from "./components/HistoryItem";

// Функция для вычисления расстояния между двумя точками
const calculateDistance = (x1: number, y1: number, x2: number, y2: number): number => {
  return Math.sqrt(Math.pow(x2 - x1, 2) + Math.pow(y2 - y1, 2));
};

export default function App() {
  const [dimensions, setDimensions] = useState<TriangleDimensions>({
    pointA: { x: '', y: '' },
    pointB: { x: '', y: '' },
    pointC: { x: '', y: '' }
  });
  const [perimeter, setPerimeter] = useState<number | null>(null);
  const [history, setHistory] = useState<CalculationHistory[]>([]);

  const calculatePerimeter = (): void => {
    try {
      // Проверка на пустые поля
      if (!dimensions.pointA.x || !dimensions.pointA.y ||
          !dimensions.pointB.x || !dimensions.pointB.y ||
          !dimensions.pointC.x || !dimensions.pointC.y) {
        throw new Error("Введите все координаты вершин");
      }

      // Преобразование строк в числа
      const x1 = parseFloat(dimensions.pointA.x);
      const y1 = parseFloat(dimensions.pointA.y);
      const x2 = parseFloat(dimensions.pointB.x);
      const y2 = parseFloat(dimensions.pointB.y);
      const x3 = parseFloat(dimensions.pointC.x);
      const y3 = parseFloat(dimensions.pointC.y);

      // Проверка на корректность чисел
      if (isNaN(x1) || isNaN(y1) || isNaN(x2) || isNaN(y2) || isNaN(x3) || isNaN(y3)) {
        throw new Error("Некорректные значения координат");
      }

      // Проверка на совпадение точек (чтобы треугольник был невырожденным)
      if ((x1 === x2 && y1 === y2) ||
          (x1 === x3 && y1 === y3) ||
          (x2 === x3 && y2 === y3)) {
        throw new Error("Точки не должны совпадать");
      }

      // Вычисление длин сторон
      const sideAB = calculateDistance(x1, y1, x2, y2);
      const sideBC = calculateDistance(x2, y2, x3, y3);
      const sideCA = calculateDistance(x3, y3, x1, y1);

      // Проверка на существование треугольника (неравенство треугольника)
      if (sideAB + sideBC <= sideCA ||
          sideAB + sideCA <= sideBC ||
          sideBC + sideCA <= sideAB) {
        throw new Error("Точки не образуют треугольник");
      }

      // Вычисление периметра
      const calculatedPerimeter = sideAB + sideBC + sideCA;

      // Формирование строки с вычислением
      const calculation = `AB(${sideAB.toFixed(2)}) + BC(${sideBC.toFixed(2)}) + CA(${sideCA.toFixed(2)})`;

      // Создание записи истории
      const result: CalculationHistory = {
        shape: shapeConfigs.triangle.name,
        perimeter: calculatedPerimeter.toFixed(2),
        calculation,
        timestamp: new Date().toLocaleTimeString(),
      };

      setPerimeter(calculatedPerimeter);
      setHistory(prev => [result, ...prev.slice(0, 9)]);
    } catch (error) {
      Alert.alert('Ошибка', (error as Error).message);
    }
  };

  const clearInputs = (): void => {
    setDimensions({
      pointA: { x: '', y: '' },
      pointB: { x: '', y: '' },
      pointC: { x: '', y: '' }
    });
    setPerimeter(null);
  };

  const clearHistory = (): void => {
    setHistory([]);
  };

  const handleDimensionChange = (key: string, value: string): void => {
    const [point, coord] = key.split('.') as [keyof TriangleDimensions, 'x' | 'y'];
    setDimensions(prevState => ({
      ...prevState,
      [point]: {
        ...prevState[point],
        [coord]: value
      }
    }));
  };

  const renderInputs = (): JSX.Element => {
    const config = shapeConfigs.triangle;
    return (
        <View style={styles.inputGroup}>
          {config.inputs.map((input) => (
              <InputField
                  key={input.key}
                  placeholderText={input.placeholder}
                  value={dimensions[input.key.split('.')[0] as keyof TriangleDimensions][input.key.split('.')[1] as 'x' | 'y']}
                  label={input.label}
                  onChangeText={(text) => handleDimensionChange(input.key, text)}
              />
          ))}
        </View>
    );
  };

  const currentConfig = shapeConfigs.triangle;

  return (
      <KeyboardAvoidingView style={styles.container}
                            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView style={styles.scrollView}
                    showsVerticalScrollIndicator={false}>
          <Text style={styles.title}>Калькулятор периметра</Text>

          <View style={styles.shapeSelector}>
            <View style={styles.singleShapeContainer}>
              <Text style={styles.shapeName}>{currentConfig.name}</Text>
            </View>

            <View style={styles.formulaSection}>
              <Text style={styles.formulaLabel}>Формула</Text>
              <Text style={styles.formulaText}>{currentConfig.formula}</Text>
            </View>

            <View style={styles.inputSection}>
              <Text style={styles.sectionTitle}>Координаты вершин</Text>
              {renderInputs()}
            </View>

            <View style={styles.buttonGroup}>
              <TouchableOpacity style={styles.calculateButton}
                                onPress={calculatePerimeter}>
                <Text style={styles.calculateButtonText}>Рассчитать</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.clearButton}
                                onPress={clearInputs}>
                <Text style={styles.clearButtonText}>Очистить</Text>
              </TouchableOpacity>
            </View>

            {perimeter !== null && (
                <View style={styles.resultSection}>
                  <Text style={styles.resultTitle}>Результат:</Text>
                  <Text style={styles.perimeterText}>Периметр: {perimeter.toFixed(2)}</Text>
                  <Text style={styles.shapeName}>{currentConfig.name}</Text>
                </View>
            )}

            {history.length > 0 && (
                <View style={styles.historySection}>
                  <View style={styles.historyHeader}>
                    <Text style={styles.sectionTitle}>История расчетов</Text>
                    <TouchableOpacity onPress={clearHistory}>
                      <Text style={styles.clearHistoryText}>Очистить</Text>
                    </TouchableOpacity>
                  </View>
                  {history.map((item, index) => (
                      <HistoryItem item={item} key={index} />
                  ))}
                </View>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5"
  },
  scrollView: {
    flex: 1,
    padding: 20,
    paddingTop: 60
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 30,
    color: '#333',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 15,
    color: '#444',
  },
  shapeSelector: {
    marginBottom: 25,
  },
  singleShapeContainer: {
    backgroundColor: '#007AFF',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 20,
  },
  shapeName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  formulaSection: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 10,
    marginBottom: 25,
    borderLeftWidth: 4,
    borderLeftColor: "#FF9500"
  },
  formulaLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: '#666',
    marginBottom: 5
  },
  formulaText: {
    fontSize: 16,
    fontWeight: "600",
    color: '#FF9500',
    fontStyle: 'italic',
  },
  inputSection: {
    marginBottom: 25,
  },
  inputGroup: {
    gap: 5,
  },
  buttonGroup: {
    flexDirection: 'row',
    gap: 15,
    marginBottom: 25,
  },
  calculateButton: {
    flex: 2,
    backgroundColor: '#007AFF',
    padding: 18,
    borderRadius: 10,
    alignItems: 'center',
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  calculateButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  clearButton: {
    flex: 1,
    backgroundColor: '#ff3b30',
    padding: 18,
    borderRadius: 10,
    alignItems: 'center',
    shadowColor: '#ff3b30',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  clearButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  resultSection: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#34C759',
    marginBottom: 25,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  resultTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 10,
    color: '#666',
  },
  perimeterText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#34C759',
    marginBottom: 5,
  },
  historySection: {
    marginBottom: 25,
  },
  historyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  clearHistoryText: {
    color: '#ff3b30',
    fontSize: 14,
    fontWeight: '500',
  }
});