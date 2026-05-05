import "server-only";
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  renderToBuffer,
} from "@react-pdf/renderer";
import type { EvaluationDoc } from "@/lib/schemas/evaluation";
import type { Rubric } from "@/lib/schemas/rubric";
import { formatDate } from "@/lib/utils";

const styles = StyleSheet.create({
  page: { padding: 32, fontSize: 11, fontFamily: "Helvetica", color: "#0f172a" },
  h1: { fontSize: 18, marginBottom: 6, fontFamily: "Helvetica-Bold" },
  h2: { fontSize: 13, marginTop: 12, marginBottom: 6, fontFamily: "Helvetica-Bold" },
  meta: { fontSize: 10, color: "#475569", marginBottom: 12 },
  totalBox: {
    border: "1pt solid #2563eb",
    padding: 10,
    borderRadius: 4,
    marginBottom: 14,
  },
  total: { fontSize: 22, fontFamily: "Helvetica-Bold", color: "#1d4ed8" },
  criterion: {
    border: "1pt solid #e2e8f0",
    padding: 8,
    borderRadius: 4,
    marginBottom: 8,
  },
  cTitle: { fontFamily: "Helvetica-Bold", marginBottom: 4 },
  score: { color: "#1d4ed8", fontFamily: "Helvetica-Bold" },
  bullet: { marginLeft: 10, marginBottom: 2 },
  para: { marginBottom: 4, lineHeight: 1.4 },
});

interface Props {
  evaluation: EvaluationDoc;
  rubric: Rubric;
}

function ReportDoc({ evaluation, rubric }: Props): JSX.Element {
  const result = evaluation.result;
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <Text style={styles.h1}>Báo cáo đánh giá đề cương học phần</Text>
        <Text style={styles.meta}>
          File: {evaluation.fileName} | Rubric: {rubric.name} (v
          {evaluation.rubricVersion}) | Ngày: {formatDate(evaluation.createdAt)}
        </Text>

        {result ? (
          <>
            <View style={styles.totalBox}>
              <Text>Điểm tổng</Text>
              <Text style={styles.total}>{result.totalScore.toFixed(1)} / 10</Text>
            </View>

            <Text style={styles.h2}>Tổng kết</Text>
            <Text style={styles.para}>{result.summary}</Text>

            <Text style={styles.h2}>Đánh giá theo tiêu chí</Text>
            {rubric.criteria.map((c) => {
              const s = result.scores[c.key];
              if (!s) return null;
              return (
                <View key={c.key} style={styles.criterion} wrap={false}>
                  <Text style={styles.cTitle}>
                    {c.label} — <Text style={styles.score}>{s.score.toFixed(1)}/{c.maxScore}</Text>
                  </Text>
                  <Text style={styles.para}>{s.comments}</Text>
                  {s.suggestions.length > 0 && (
                    <View>
                      <Text style={styles.cTitle}>Gợi ý cải thiện:</Text>
                      {s.suggestions.map((sug, i) => (
                        <Text key={i} style={styles.bullet}>• {sug}</Text>
                      ))}
                    </View>
                  )}
                </View>
              );
            })}

            {result.strengthsHighlights.length > 0 && (
              <View>
                <Text style={styles.h2}>Điểm mạnh</Text>
                {result.strengthsHighlights.map((s, i) => (
                  <Text key={i} style={styles.bullet}>• {s}</Text>
                ))}
              </View>
            )}

            {result.improvementAreas.length > 0 && (
              <View>
                <Text style={styles.h2}>Vùng cần cải thiện</Text>
                {result.improvementAreas.map((s, i) => (
                  <Text key={i} style={styles.bullet}>• {s}</Text>
                ))}
              </View>
            )}
          </>
        ) : (
          <Text>Chưa có kết quả đánh giá.</Text>
        )}
      </Page>
    </Document>
  );
}

export async function renderEvaluationPdf(props: Props): Promise<Buffer> {
  return renderToBuffer(<ReportDoc {...props} />);
}
