if(NOT TARGET fbjni::fbjni)
add_library(fbjni::fbjni SHARED IMPORTED)
set_target_properties(fbjni::fbjni PROPERTIES
    IMPORTED_LOCATION "C:/Users/Asus/.gradle/caches/9.4.1/transforms/3f34394e1eba933495dacbbb5b6ee651/transformed/fbjni-0.8.1/prefab/modules/fbjni/libs/android.armeabi-v7a/libfbjni.so"
    INTERFACE_INCLUDE_DIRECTORIES "C:/Users/Asus/.gradle/caches/9.4.1/transforms/3f34394e1eba933495dacbbb5b6ee651/transformed/fbjni-0.8.1/prefab/modules/fbjni/include"
    INTERFACE_LINK_LIBRARIES ""
)
endif()

