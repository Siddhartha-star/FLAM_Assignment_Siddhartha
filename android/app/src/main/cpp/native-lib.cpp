#include <jni.h>
#include <opencv2/opencv.hpp>
#include <opencv2/imgproc.hpp>
#include <opencv2/core.hpp>

using namespace cv;

extern "C"
JNIEXPORT jobject JNICALL
Java_com_flam_edgedetect_MainActivity_applyEdgeDetection(JNIEnv *env, jobject thiz, jlong matAddr) {
    Mat &mat = *(Mat *) matAddr;
    Mat grayMat, edges;

    cvtColor(mat, grayMat, COLOR_RGBA2GRAY);
    GaussianBlur(grayMat, grayMat, Size(5, 5), 1.5);
    Canny(grayMat, edges, 50, 150);

    cvtColor(edges, mat, COLOR_GRAY2RGBA);
    return mat;
}

